// 自動判定（SPEC 6-5）
// judgePart(part, codeState, run) … part（問題）のテストを全部動かして、合格かどうかを返す。
// run(req) はコードを動かす関数（ブラウザでは Web Worker、テストでは engine.execute）。
import { initialFormState, labelOf } from '../mock-servicenow/gform.js';
import { freshDb } from '../mock-servicenow/sampleData.js';
import { matchCondition } from '../mock-servicenow/glideRecord.js';
import { formatDetail } from './format.js';

/** コードからコメントを取り除く（文字列の中の // などはそのまま） */
export function stripComments(code) {
  const s = String(code ?? '');
  let out = '';
  let i = 0;
  let quote = null;
  while (i < s.length) {
    const c = s[i];
    const n = s[i + 1];
    if (quote) {
      out += c;
      if (c === '\\') {
        out += n ?? '';
        i += 2;
        continue;
      }
      if (c === quote) quote = null;
      i++;
      continue;
    }
    if (c === '"' || c === "'" || c === '`') {
      quote = c;
      out += c;
      i++;
      continue;
    }
    if (c === '/' && n === '/') {
      while (i < s.length && s[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && n === '*') {
      i += 2;
      while (i < s.length && !(s[i] === '*' && s[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** かっこの数が合っているか調べる（SyntaxError のときのヒント用）。合っていなければ説明の文を返す */
export function bracketHint(code) {
  const src = stripComments(code).replace(/(["'`])(?:\\.|(?!\1)[^\\])*\1/g, '""');
  const pairs = [['(', ')', 'かっこ ( )'], ['{', '}', '波かっこ { }'], ['[', ']', '角かっこ [ ]']];
  for (const [o, c, name] of pairs) {
    const open = src.split(o).length - 1;
    const close = src.split(c).length - 1;
    if (open > close) return `${name} の「${o}」が ${open - close} 個多いようです（閉じ忘れ？）`;
    if (close > open) return `${name} の「${c}」が ${close - open} 個多いようです`;
  }
  const quotes = (src.match(/["'`]/g) || []).length;
  if (quotes % 2) return 'クォート（" や \'）の閉じ忘れがあるようです';
  return null;
}

/** 出力のうち「表示された行」（console.log・gs.info）。改行を含むものは行に分ける */
export function printedLines(result) {
  return (result.logs || [])
    .filter((l) => (l.level === 'log' || l.level === 'info') && l.side !== 'server')
    .flatMap((l) => l.text.split('\n'));
}

export function deepEqual(a, b) {
  if (Number.isNaN(a) && Number.isNaN(b)) return true;
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.prototype.hasOwnProperty.call(b, k) && deepEqual(a[k], b[k]));
}

/** 問題の「コードの形」：mode ごとに、編集する欄の名前 */
export function editorsOf(mode) {
  if (mode === 'ajax') return ['include', 'client'];
  if (mode === 'include') return ['include', 'server'];
  return ['main'];
}

/** codeState（画面で書いたコード）から、実行のリクエストを作る */
export function buildRequest(part, codeState, extra = {}) {
  const mode = part.mode;
  const req = { mode, db: freshDb(), onChangeField: part.onChangeField, ...extra };
  if (mode === 'ajax' || mode === 'include') {
    req.code = mode === 'ajax'
      ? { include: codeState.include ?? '', client: codeState.client ?? '' }
      : { include: codeState.include ?? '', server: codeState.server ?? '' };
    req.include = {
      name: codeState.includeName ?? (part.include && part.include.name),
      clientCallable: codeState.clientCallable ?? Boolean(part.include && part.include.clientCallable),
    };
  } else {
    req.code = typeof codeState === 'string' ? codeState : codeState.main ?? '';
  }
  return req;
}

/** codeState の全部のコード（mustUse 用） */
function allCode(codeState, editor) {
  if (typeof codeState === 'string') return codeState;
  if (editor) return codeState[editor] ?? '';
  return ['main', 'include', 'client', 'server'].map((k) => codeState[k] ?? '').join('\n');
}

function errorText(r) {
  if (r.timedOut) return '2秒以内に終わりませんでした。無限ループになっていないか確認しよう';
  if (r.error) return `${r.error.name}: ${r.error.message}`;
  return null;
}

const countBy = (msgs, type) => (msgs || []).filter((m) => m.type === type).length;
const fmtCount = (exp) => (typeof exp === 'object' ? `${exp.min}件以上` : `${exp}件`);
const okCount = (actual, exp) => (typeof exp === 'object' ? actual >= exp.min : actual === exp);

function rowsMatching(db, table, where = []) {
  return (db[table] || []).filter((r) => where.every(([field, op, value]) => matchCondition(r, { field, op: String(op).toUpperCase(), value })));
}

/** form テストの期待値を1つずつ確認して、最初に違ったところを返す */
function checkForm(expect, r) {
  const form = r.form;
  const submits = (r.actionResults || []).filter((a) => a.type === 'submit');
  const last = submits[submits.length - 1];
  const checks = [];
  if ('returnValue' in expect) {
    const actual = last ? last.returnValue : { __undefined: true };
    checks.push(['onSubmit の戻り値', deepEqual(actual, expect.returnValue), formatDetail(expect.returnValue), formatDetail(actual)]);
  }
  if ('submitted' in expect) {
    const actual = Boolean(last && last.outcome === 'submitted');
    const word = (b) => (b ? '申請される' : '申請されない');
    checks.push(['申請の結果', actual === expect.submitted, word(expect.submitted), word(actual)]);
  }
  for (const [f, v] of Object.entries(expect.values || {})) {
    const actual = form.fields[f] ? form.fields[f].value : '（欄がない）';
    checks.push([`「${labelOf(f)}」の値`, actual === String(v), formatDetail(String(v)), formatDetail(actual)]);
  }
  if ('infoMessages' in expect) {
    const n = countBy(form.messages, 'info');
    checks.push(['上部のお知らせ（info）の数', okCount(n, expect.infoMessages), fmtCount(expect.infoMessages), `${n}件`]);
  }
  if ('errorMessages' in expect) {
    const n = countBy(form.messages, 'error');
    checks.push(['上部のエラー（error）の数', okCount(n, expect.errorMessages), fmtCount(expect.errorMessages), `${n}件`]);
  }
  if ('messageIncludes' in expect) {
    const ok = form.messages.some((m) => m.text.includes(expect.messageIncludes));
    checks.push(['上部のメッセージの文', ok, `「${expect.messageIncludes}」を含む`, form.messages.map((m) => m.text).join(' / ') || '（なし）']);
  }
  for (const [f, type] of Object.entries(expect.fieldMsg || {})) {
    const msgs = form.fieldMsgs[f] || [];
    const actual = msgs.length ? msgs.map((m) => m.type).join(',') : 'none';
    const ok = type === 'none' ? msgs.length === 0 : msgs.some((m) => m.type === type);
    const w = (t) => (t === 'none' ? 'なし' : t);
    checks.push([`「${labelOf(f)}」の欄の下のメッセージ`, ok, w(type), w(actual)]);
  }
  for (const key of ['mandatory', 'readOnly', 'display']) {
    const names = { mandatory: '必須', readOnly: '読み取り専用', display: '表示' };
    for (const [f, v] of Object.entries(expect[key] || {})) {
      const actual = form.fields[f] ? form.fields[f][key] : undefined;
      checks.push([`「${labelOf(f)}」の${names[key]}`, actual === v, String(v), String(actual)]);
    }
  }
  return checks;
}

function checkDb(expect, r) {
  const checks = [];
  if (expect.logs) {
    const actual = printedLines(r).map((s) => s.trim());
    const exp = expect.logs.map((s) => String(s).trim());
    checks.push(['gs.info の出力', deepEqual(actual, exp), exp.join(' / ') || '（なし）', actual.join(' / ') || '（なし）']);
  }
  for (const s of expect.logsInclude || []) {
    const ok = printedLines(r).some((l) => l.includes(s));
    checks.push(['出力の中身', ok, `「${s}」を含む行がある`, printedLines(r).join(' / ') || '（なし）']);
  }
  if ('aborted' in expect) {
    const w = (b) => (b ? '保存を中止する' : '保存される');
    checks.push(['保存の結果', r.aborted === expect.aborted, w(expect.aborted), w(r.aborted)]);
  }
  if ('errorMessages' in expect) {
    const n = countBy(r.messages, 'error');
    checks.push(['gs.addErrorMessage の数', okCount(n, expect.errorMessages), fmtCount(expect.errorMessages), `${n}件`]);
  }
  if ('infoMessages' in expect) {
    const n = countBy(r.messages, 'info');
    checks.push(['gs.addInfoMessage の数', okCount(n, expect.infoMessages), fmtCount(expect.infoMessages), `${n}件`]);
  }
  if (expect.count) {
    const { table, where, equals } = expect.count;
    const n = rowsMatching(r.db || {}, table, where).length;
    checks.push([expect.count.label || `${table} の件数`, n === equals, `${equals}件`, `${n}件`]);
  }
  if (expect.record) {
    const { table, where, values } = expect.record;
    const rows = rowsMatching(r.db || {}, table, where);
    const ok = rows.some((row) => Object.entries(values || {}).every(([k, v]) => String(row[k] ?? '') === String(v)));
    const exp = Object.entries(values || {}).map(([k, v]) => `${k}=${v}`).join(', ');
    const act = rows.length ? rows.map((row) => Object.keys(values || {}).map((k) => `${k}=${row[k]}`).join(', ')).join(' / ') : '（見つからない）';
    checks.push([expect.record.label || `${table} のレコード`, ok, exp, act]);
  }
  return checks;
}

/** テストで入れる値の説明（例：hp = 80 のとき） */
export function globalsText(globals) {
  return Object.entries(globals || {}).map(([k, v]) => `${k} = ${formatDetail(v)}`).join('、');
}

function outputLabel(t) {
  const out = t.expected.length ? t.expected.join(' / ') : '（何も表示しない）';
  return t.globals ? `${globalsText(t.globals)} のとき → ${out}` : `出力が「${out}」`;
}

function fromChecks(label, checks, run) {
  const bad = checks.find((c) => !c[1]);
  if (!bad) return { label, passed: true, run };
  return { label, passed: false, detail: `${bad[0]}　期待：${bad[2]}　実際：${bad[3]}`, run };
}

/**
 * 問題を判定する。
 * 戻り値：{ passed, results: [{ label, passed, detail, run }], firstRun }
 */
export async function judgePart(part, codeState, run) {
  const results = [];
  let firstRun = null;
  // 一度時間切れ（無限ループなど）になったら、残りのテストは動かさない（2秒ずつ待たせないため）
  let timedOutRun = null;
  const doRun = async (extra) => {
    if (timedOutRun) return timedOutRun;
    const r = await run(buildRequest(part, codeState, extra));
    if (r.timedOut) timedOutRun = r;
    if (!firstRun) firstRun = r;
    return r;
  };
  // 同じ条件（globals）の実行は1回にまとめる
  const runCache = new Map();
  const getMain = async (globals) => {
    const key = JSON.stringify(globals || null);
    if (!runCache.has(key)) runCache.set(key, await doRun(globals ? { globals } : {}));
    return runCache.get(key);
  };
  let firstGlobals = null;

  // 関数のテストは、まとめて1回で動かす
  const fnTests = part.tests.filter((t) => t.type === 'function');
  let fnRun = null;
  if (fnTests.length) fnRun = await doRun({ calls: fnTests.map((t) => ({ name: t.fn, args: t.args || [] })) });

  for (const t of part.tests) {
    if (t.type === 'output') {
      const label = t.label || outputLabel(t);
      // テストが値を入れる変数を、自分で作っていないか
      const redeclared = Object.keys(t.globals || {}).find((n) => new RegExp(`\\b(?:let|const|var)\\s+${n}\\b`).test(stripComments(allCode(codeState))));
      if (redeclared) {
        results.push({ label, passed: false, detail: `この課題では、変数「${redeclared}」を自分で作らないでね（テストのたびに、いろいろな値が入ります）` });
        continue;
      }
      if (!firstRun && t.globals) firstGlobals = t.globals;
      const r = await getMain(t.globals);
      const err = errorText(r);
      if (err) {
        results.push({ label, passed: false, detail: err, run: r });
        continue;
      }
      const actual = printedLines(r).map((s) => s.trim());
      const exp = t.expected.map((s) => String(s).trim());
      if (deepEqual(actual, exp)) {
        results.push({ label, passed: true });
      } else {
        const i = exp.findIndex((e, k) => e !== actual[k]);
        const k = i < 0 ? exp.length : i;
        results.push({
          label,
          passed: false,
          detail: `${k + 1}行目　期待：${exp[k] ?? '（なし）'}　実際：${actual[k] ?? '（なし）'}`
            + (actual.length !== exp.length ? `（出力は ${exp.length} 行のはずが ${actual.length} 行）` : ''),
        });
      }
    } else if (t.type === 'function') {
      const i = fnTests.indexOf(t);
      const label = t.label || `${t.fn}(${(t.args || []).map(formatDetail).join(', ')}) → ${formatDetail(t.expected)}`;
      const err = errorText(fnRun);
      if (err) {
        results.push({ label, passed: false, detail: err, run: fnRun });
        continue;
      }
      const c = fnRun.calls && fnRun.calls[i];
      if (!c || c.missing) {
        results.push({ label, passed: false, detail: `関数「${t.fn}」が見つかりません。名前のつづりを確認しよう` });
      } else if (!c.ok) {
        results.push({ label, passed: false, detail: `関数の中でエラー：${c.error.name}: ${c.error.message}` });
      } else if (deepEqual(c.value, t.expected)) {
        results.push({ label, passed: true });
      } else {
        results.push({ label, passed: false, detail: `期待：${formatDetail(t.expected)}　実際：${formatDetail(c.value)}` });
      }
    } else if (t.type === 'form') {
      const r = await doRun({ form: initialFormState(t.formInit || {}), actions: t.steps });
      const label = t.label || 'フォームの動き';
      const err = errorText(r);
      if (err) results.push({ label, passed: false, detail: err, run: r });
      else results.push(fromChecks(label, checkForm(t.expect || {}, r), r));
    } else if (t.type === 'db') {
      const label = t.label || 'データの状態';
      const r = part.br
        ? await doRun({ br: { ...part.br, record: t.record || {}, sysId: t.sysId } })
        : await getMain();
      const err = errorText(r);
      if (err) results.push({ label, passed: false, detail: err, run: r });
      else results.push(fromChecks(label, checkDb(t.expect || {}, r), r));
    } else if (t.type === 'mustUse' || t.type === 'mustNotUse') {
      const re = new RegExp(t.pattern, t.flags || '');
      const found = re.test(stripComments(allCode(codeState, t.editor)));
      const ok = t.type === 'mustUse' ? found : !found;
      const label = t.label || (t.type === 'mustUse' ? `決められた書き方（${t.pattern}）を使っている` : `使ってはいけない書き方（${t.pattern}）を使っていない`);
      results.push(ok ? { label, passed: true } : { label, passed: false, detail: t.message || label });
    }
  }
  // 判定に関係なく、出力を見せるための実行
  if (!firstRun) {
    const g = (part.tests.find((t) => t.globals) || {}).globals;
    firstGlobals = g || null;
    await getMain(g);
  }
  return { passed: results.length > 0 && results.every((r) => r.passed), results, firstRun, firstGlobals };
}
