// ユーザーのコードを動かす本体（SPEC 6-3・6-4・7）。
// ブラウザでは runner.worker.js（Web Worker）の中で動き、テスト（Vitest）では直接呼ぶ。
//
// execute(req) の req：
//   mode: 'js' | 'client' | 'ajax' | 'server' | 'include' | 'br'
//   code: 文字列（ajax は { include, client }、include は { include, server }）
//   include: { name, clientCallable }      … Script Include の設定（ajax / include）
//   form: フォームの状態（client / ajax。なければ初期状態）
//   actions: [{ type: 'load' } | { type: 'change', field, value } | { type: 'submit' }]
//   onChangeField: onChange が見張る欄の名前
//   db: 練習用データベース（なければ初期状態）
//   br: { table, when, operation, record, sysId }   … Business Rule の設定（br）
//   calls: [{ name, args }]                  … 関数のテスト用（js）
//   globals: { 名前: 値 }                     … テストで入れる変数（js）
import { formatArgs, formatValue } from './format.js';
import { hintFor } from './errorsJa.js';
import { createTimers } from './timers.js';
import { freshDb } from '../mock-servicenow/sampleData.js';
import { createGlideRecordClass, GR_MARK } from '../mock-servicenow/glideRecord.js';
import { createGs } from '../mock-servicenow/gs.js';
import { createGForm, initialFormState, missingMandatory } from '../mock-servicenow/gform.js';
import { Class, ensureExtendsObject, createAbstractAjaxProcessor, isValidIncludeName, findClassName } from '../mock-servicenow/scriptInclude.js';
import { createGlideAjaxClass } from '../mock-servicenow/glideAjax.js';
import { prepareCurrent, saveBeforeAfterRule, finishBeforeRule } from '../mock-servicenow/businessRule.js';

const MAX_LOGS = 1000;
const TIMER_PARAMS = ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'];
// どの欄のコードか（エラーの場所の表示用）
const WHERE = {
  'sq-user.js': null,
  'sq-client.js': 'client',
  'sq-include.js': 'include',
  'sq-server.js': 'server',
  'sq-br.js': null,
};

// new Function で包んだぶんの行のずれ（ブラウザによって違うので、実際に測る）
const offsetCache = new Map();
function lineOffset(params) {
  const key = params.join(',');
  if (offsetCache.has(key)) return offsetCache.get(key);
  let off = null;
  try {
    new Function(...params, 'throw new Error("calibrate")\n//# sourceURL=sq-calibrate.js')();
  } catch (e) {
    const m = String((e && e.stack) || '').match(/sq-calibrate\.js:(\d+)/);
    off = m ? Number(m[1]) - 1 : null;
  }
  offsetCache.set(key, off);
  return off;
}

function isIdent(name) {
  return /^[A-Za-z_$][\w$]*$/.test(String(name));
}

/** postMessage で送れる、ただの値に変換する（関数や undefined も表せるように） */
export function toPlain(v, seen = new WeakSet()) {
  if (v === undefined) return { __undefined: true };
  if (typeof v === 'bigint') return String(v);
  if (typeof v === 'symbol') return v.toString();
  if (typeof v === 'function') return { __function: v.name || '' };
  if (v === null || typeof v !== 'object') return v;
  if (v[GR_MARK]) return '[object GlideRecord]';
  if (seen.has(v)) return '[循環]';
  seen.add(v);
  if (Array.isArray(v)) return v.map((x) => toPlain(x, seen));
  if (v instanceof Date) return v.toISOString();
  if (v instanceof Error) return `${v.name}: ${v.message}`;
  const o = {};
  for (const k of Object.keys(v)) o[k] = toPlain(v[k], seen);
  return o;
}

export async function execute(req, opts = {}) {
  ensureExtendsObject();
  const out = {
    logs: [],
    logsTruncated: false,
    messages: [],
    error: null,
    form: null,
    actionResults: [],
    db: null,
    aborted: false,
    savedSysId: null,
    calls: null,
    asyncTimedOut: false,
  };
  const ctx = { compiled: {} };

  // ---- 出力の記録 ----
  const log = {
    add(level, text, side) {
      if (out.logs.length >= MAX_LOGS) {
        out.logsTruncated = true;
        return;
      }
      const entry = side ? { level, text: String(text), side } : { level, text: String(text) };
      out.logs.push(entry);
      if (opts.onLog) opts.onLog(entry);
    },
    note(text) {
      this.add('note', text);
    },
  };
  const serverLog = {
    add: (level, text) => log.add(level, text, 'server'),
    note: (text) => log.add('note', text, 'server'),
  };

  const makeConsole = (target, serverSide) => {
    let noted = false;
    const tell = () => {
      if (serverSide && !noted) {
        noted = true;
        target.note('（ヒント）ServiceNow のサーバー側では、gs.info で出力するのが基本です。');
      }
    };
    const c = {
      log: (...a) => (tell(), target.add('log', formatArgs(a))),
      info: (...a) => (tell(), target.add('log', formatArgs(a))),
      debug: (...a) => (tell(), target.add('log', formatArgs(a))),
      table: (...a) => (tell(), target.add('log', formatArgs(a))),
      warn: (...a) => target.add('warn', formatArgs(a)),
      error: (...a) => target.add('error', formatArgs(a)),
    };
    return c;
  };

  // ---- エラーの記録 ----
  const toErrorInfo = (e, fallbackLabel) => {
    const isErr = e !== null && typeof e === 'object' && 'message' in e;
    const name = isErr ? String(e.name || 'Error') : '例外';
    const message = isErr ? String(e.message) : formatValue(e);
    let label = fallbackLabel;
    let line = null;
    const stack = isErr ? String(e.stack || '') : '';
    const m = stack.match(/(sq-(?:user|client|include|server|br)\.js):(\d+)/);
    if (m) {
      label = m[1];
      const c = ctx.compiled[label];
      const off = c ? lineOffset(c.params) : null;
      if (off !== null) {
        const L = Number(m[2]) - off;
        if (L >= 1 && (!c || L <= c.lines)) line = L;
      }
    }
    return { name, message, line, where: label ? WHERE[label] ?? null : null, hint: hintFor(name) };
  };
  const setError = (e, label) => {
    if (!out.error) out.error = toErrorInfo(e, label);
  };

  const compile = (code, params, label, tail = '') => {
    const src = String(code ?? '');
    ctx.compiled[label] = { params, lines: src.split('\n').length };
    return new Function(...params, `${src}\n;${tail}\n//# sourceURL=${label}`);
  };

  const timers = createTimers({ onError: (e) => setError(e, null) });
  const T = timers.api;
  const timerValues = [T.setTimeout, T.setInterval, T.clearTimeout, T.clearInterval];
  const maxWait = req.maxWaitMs ?? 1800;
  const idle = async () => {
    if (await timers.idle(maxWait)) out.asyncTimedOut = true;
  };

  const mode = req.mode || 'js';
  const code = req.code ?? '';
  const db = req.db ? structuredClone(req.db) : freshDb();
  const GlideRecord = createGlideRecordClass(db, log);
  const gs = createGs({ log, messages: out.messages });

  // ---- Script Include を読み込む（ajax / include） ----
  const loadInclude = () => {
    const inc = req.include || {};
    const name = inc.name;
    if (!isValidIncludeName(name)) {
      serverLog.add('gserror', `Script Include の名前「${name ?? ''}」は使えません。英字で始まる名前にしよう。`);
      return null;
    }
    const AAP = createAbstractAjaxProcessor();
    const params = ['console', 'gs', 'GlideRecord', 'Class', 'AbstractAjaxProcessor', 'global', ...TIMER_PARAMS];
    let f;
    try {
      f = compile(code.include, params, 'sq-include.js', `return typeof ${name} !== 'undefined' ? ${name} : undefined;`);
    } catch (e) {
      setError(e, 'sq-include.js');
      return null;
    }
    let cls;
    const sGs = createGs({ log: serverLog, messages: out.messages });
    try {
      cls = f(makeConsole(serverLog, true), sGs, GlideRecord, Class, AAP, { AbstractAjaxProcessor: AAP }, ...timerValues);
    } catch (e) {
      setError(e, 'sq-include.js');
      return null;
    }
    if (typeof cls !== 'function') {
      const found = findClassName(code.include);
      serverLog.add('gserror', found
        ? `Script Include の名前「${name}」と、コードのクラス名「${found}」が一致していません。同じ名前にしよう。`
        : `Script Include の中に「var ${name} = Class.create();」が見つかりません。`);
      return null;
    }
    return cls;
  };

  // ---- GlideAjax から呼ばれるサーバー側 ----
  const callServer = (processor, params) => {
    const inc = req.include || {};
    const err = (t) => serverLog.add('gserror', t);
    if (mode !== 'ajax' || !String(code.include ?? '').trim()) {
      err('この練習では、サーバー側の Script Include がありません。');
      return null;
    }
    if (!String(inc.name ?? '').trim()) {
      err('Script Include の名前（Name）がまだ入っていません。「Script Include の設定」で名前を入れよう。');
      return null;
    }
    if (processor !== inc.name) {
      err(`Script Include「${processor}」が見つかりません。new GlideAjax('…') の名前と、Script Include の名前（今は「${inc.name}」）を同じにしよう。`);
      return null;
    }
    if (!inc.clientCallable) {
      err(`Script Include「${processor}」は「Client callable」にチェックが入っていないので、クライアントから呼べません。`);
      return null;
    }
    const cls = loadInclude();
    if (!cls) return null;
    const method = params.sysparm_name;
    if (!method) {
      err("sysparm_name（呼びたい関数の名前）が送られていません。ga.addParam('sysparm_name', '関数名') を書こう。");
      return null;
    }
    if (String(method).startsWith('_')) {
      err(`「${method}」のように _ で始まる関数は、クライアントから呼べません。`);
      return null;
    }
    let inst;
    try {
      inst = new cls({ getParameter: (n) => (Object.prototype.hasOwnProperty.call(params, n) ? params[n] : null) });
    } catch (e) {
      setError(e, 'sq-include.js');
      return null;
    }
    if (typeof inst[method] !== 'function') {
      err(`Script Include「${processor}」に「${method}」という関数がありません。`);
      return null;
    }
    try {
      const rv = inst[method]();
      return rv === undefined || rv === null ? null : String(rv);
    } catch (e) {
      setError(e, 'sq-include.js');
      return null;
    }
  };

  // ---- 各モードの実行 ----
  const runJs = async () => {
    const names = [...new Set((req.calls || []).map((c) => c.name))].filter(isIdent);
    const tail = names.length
      ? `return {${names.map((n) => `${JSON.stringify(n)}: typeof ${n} === 'function' ? ${n} : undefined`).join(', ')}};`
      : '';
    const g = req.globals || {};
    const gNames = Object.keys(g).filter(isIdent);
    const params = ['console', ...TIMER_PARAMS, ...gNames];
    let fn;
    try {
      fn = compile(code, params, 'sq-user.js', tail);
    } catch (e) {
      setError(e, 'sq-user.js');
      return;
    }
    let fns;
    try {
      fns = fn(makeConsole(log, false), ...timerValues, ...gNames.map((n) => structuredClone(g[n])));
    } catch (e) {
      setError(e, 'sq-user.js');
      return;
    }
    await idle();
    if (out.error || !req.calls) return;
    out.calls = req.calls.map((c) => {
      const f = fns && fns[c.name];
      if (typeof f !== 'function') return { ok: false, missing: true };
      try {
        return { ok: true, value: toPlain(f(...structuredClone(c.args || []))) };
      } catch (e) {
        return { ok: false, error: toErrorInfo(e, 'sq-user.js') };
      }
    });
  };

  const runClient = async (isAjax) => {
    const form = req.form ? structuredClone(req.form) : initialFormState(req.formValues || {});
    out.form = form;
    const g_form = createGForm(form, log);
    const GlideAjax = createGlideAjaxClass({ callServer, schedule: T.setTimeout, log });
    const alertFn = (m) => log.add('alert', formatValue(m));
    const params = ['console', 'g_form', 'GlideAjax', 'alert', ...TIMER_PARAMS];
    const label = 'sq-client.js';
    const clientCode = isAjax ? code.client : code;
    const tail = 'return { onLoad: typeof onLoad === "function" ? onLoad : undefined, '
      + 'onChange: typeof onChange === "function" ? onChange : undefined, '
      + 'onSubmit: typeof onSubmit === "function" ? onSubmit : undefined };';
    let fn;
    try {
      fn = compile(clientCode, params, label, tail);
    } catch (e) {
      setError(e, label);
      return;
    }
    let h;
    try {
      h = fn(makeConsole(log, false), g_form, GlideAjax, alertFn, ...timerValues) || {};
    } catch (e) {
      setError(e, label);
      return;
    }
    await idle();
    for (const action of req.actions || []) {
      const ar = { type: action.type };
      try {
        if (action.type === 'load') {
          if (h.onLoad) h.onLoad();
          await idle();
          // onChange はフォームを開いたときにも動く（isLoading = true）
          if (!out.error && h.onChange && req.onChangeField && form.fields[req.onChangeField]) {
            const v = form.fields[req.onChangeField].value;
            h.onChange(null, v, v, true, false);
            await idle();
          }
        } else if (action.type === 'change') {
          const f = form.fields[action.field];
          if (f) {
            const old = f.value;
            const nv = action.value === null || action.value === undefined ? '' : String(action.value);
            f.value = nv;
            ar.field = action.field;
            if (nv !== old && h.onChange && action.field === req.onChangeField) {
              h.onChange(null, old, nv, false, false);
              await idle();
            }
          }
        } else if (action.type === 'submit') {
          const rv = h.onSubmit ? h.onSubmit() : undefined;
          ar.returnValue = toPlain(rv);
          if (rv === false) {
            ar.outcome = 'aborted';
          } else {
            const missing = missingMandatory(form);
            if (missing.length) {
              form.messages.push({ type: 'error', text: `次の必須項目が入力されていません: ${missing.join(', ')}` });
              ar.outcome = 'mandatory';
            } else {
              ar.outcome = 'submitted';
            }
          }
          form.status = ar.outcome;
          await idle();
        }
      } catch (e) {
        setError(e, label);
      }
      out.actionResults.push(ar);
      if (out.error) break;
    }
  };

  const runServer = async (withInclude) => {
    const params = ['console', 'gs', 'GlideRecord', ...TIMER_PARAMS];
    const values = [makeConsole(log, true), gs, GlideRecord, ...timerValues];
    if (withInclude) {
      const cls = loadInclude();
      if (!cls) return;
      params.push(req.include.name);
      values.push(cls);
    }
    let fn;
    try {
      fn = compile(withInclude ? code.server : code, params, 'sq-server.js');
    } catch (e) {
      setError(e, 'sq-server.js');
      return;
    }
    try {
      fn(...values);
    } catch (e) {
      setError(e, 'sq-server.js');
      return;
    }
    await idle();
  };

  const runBr = async () => {
    const br = { when: 'before', operation: 'insert', ...(req.br || {}) };
    if (!db[br.table]) {
      log.note(`（練習用の注意）テーブル「${br.table}」はありません。`);
      return;
    }
    const { current, previous } = prepareCurrent(GlideRecord, br);
    if (br.operation === 'update' && !previous) {
      log.note('（練習用の注意）更新するレコードが見つかりません。');
      return;
    }
    const afterId = saveBeforeAfterRule(current, br);
    let fn;
    try {
      fn = compile(code, ['console', 'gs', 'GlideRecord', 'current', 'previous', ...TIMER_PARAMS], 'sq-br.js');
    } catch (e) {
      setError(e, 'sq-br.js');
      return;
    }
    try {
      fn(makeConsole(log, true), gs, GlideRecord, current, previous, ...timerValues);
    } catch (e) {
      setError(e, 'sq-br.js');
      return;
    }
    await idle();
    const fin = finishBeforeRule(current, br);
    out.aborted = fin.aborted;
    out.savedSysId = fin.sysId || afterId || null;
  };

  try {
    if (mode === 'js') await runJs();
    else if (mode === 'client') await runClient(false);
    else if (mode === 'ajax') await runClient(true);
    else if (mode === 'server') await runServer(false);
    else if (mode === 'include') await runServer(true);
    else if (mode === 'br') await runBr();
    else log.note(`（練習用の注意）mode「${mode}」はありません。`);
  } catch (e) {
    setError(e, null);
  } finally {
    timers.clearAll();
  }
  if (['server', 'include', 'br', 'ajax'].includes(mode)) out.db = db;
  return out;
}
