// 実行結果・判定結果の表示
import { h } from './dom.js';
import { renderForm } from './formView.js';
import { guessSyntaxErrorLine } from '../runner/syntaxLine.js';
import { bracketHint } from '../runner/judge.js';
import { TABLE_COLUMNS } from '../mock-servicenow/sampleData.js';

const WHERE_NAME = { client: 'クライアントスクリプト', include: 'Script Include', server: 'サーバー側スクリプト' };
const LEVEL_TAG = { info: 'gs.info', gswarn: 'gs.warn', gserror: 'gs.error', warn: 'warn', error: 'error', alert: 'alert' };

/** エラーの行番号（なければ SyntaxError のときだけ推測する） */
export function errorLineOf(error, codeOf) {
  if (!error) return null;
  if (error.line) return error.line;
  if (error.name === 'SyntaxError' && codeOf) return guessSyntaxErrorLine(codeOf(error.where));
  return null;
}

export function renderError(error, codeOf) {
  const line = errorLineOf(error, codeOf);
  const where = error.where ? `${WHERE_NAME[error.where] || error.where} の ` : '';
  const pos = line ? `（${where}${line}行目${error.line ? '' : 'あたり'}）` : where ? `（${where.trim()}）` : '';
  return h('div', { class: 'err-box' },
    h('div', { class: 'm' }, error.name === '時間切れ' ? `⏱ ${error.message}` : `❌ ${error.name}: ${error.message}${pos}`),
    error.hint ? h('div', { class: 'h' }, `💡 ${error.hint}`) : null,
    error.name === 'SyntaxError' && codeOf && bracketHint(codeOf(error.where)) ? h('div', { class: 'h' }, `🔎 ${bracketHint(codeOf(error.where))}`) : null);
}

/** 練習用データの変化（追加・変更・削除）を調べる */
export function dbChanges(before, after) {
  const changes = [];
  for (const table of Object.keys(after || {})) {
    const oldRows = (before && before[table]) || [];
    const newRows = after[table] || [];
    const oldById = new Map(oldRows.map((r) => [r.sys_id, r]));
    const newIds = new Set(newRows.map((r) => r.sys_id));
    for (const r of newRows) {
      const o = oldById.get(r.sys_id);
      if (!o) {
        changes.push({ kind: 'add', table, row: r });
        continue;
      }
      const fields = [...new Set([...Object.keys(o), ...Object.keys(r)])]
        .filter((k) => String(o[k] ?? '') !== String(r[k] ?? ''))
        .map((k) => ({ field: k, from: o[k] ?? '', to: r[k] ?? '' }));
      if (fields.length) changes.push({ kind: 'update', table, row: r, fields });
    }
    for (const o of oldRows) if (!newIds.has(o.sys_id)) changes.push({ kind: 'delete', table, row: o });
  }
  return changes;
}

function renderDbChanges(changes) {
  const box = h('div', { class: 'db-changes' }, h('div', { class: 'small faint' }, '練習用データの変化'));
  if (!changes.length) {
    box.append(h('div', { class: 'small muted' }, '（変化なし）'));
    return box;
  }
  for (const c of changes.slice(0, 30)) {
    const id = c.row.number || c.row.name || c.row.sys_id;
    if (c.kind === 'add') {
      const cols = (TABLE_COLUMNS[c.table] || Object.keys(c.row)).filter((k) => k !== 'sys_id' && k !== 'number' && String(c.row[k] ?? '') !== '');
      box.append(h('div', { class: 'dbc add' }, `➕ ${c.table} に追加：${id}（${cols.map((k) => `${k}=${c.row[k]}`).join('、') || '値なし'}）`));
    } else if (c.kind === 'update') {
      box.append(h('div', { class: 'dbc upd' }, `✏ ${c.table} の ${id}：${c.fields.map((f) => `${f.field} ${f.from === '' ? '（空）' : f.from} → ${f.to === '' ? '（空）' : f.to}`).join('、')}`));
    } else {
      box.append(h('div', { class: 'dbc del' }, `🗑 ${c.table} から削除：${id}`));
    }
  }
  if (changes.length > 30) box.append(h('div', { class: 'small muted' }, `ほか ${changes.length - 30} 件`));
  return box;
}

/**
 * 1回の実行結果を表示する。
 * opts: { title, showForm, users, codeOf(where) → コード, consoleNote, dbBase（実行前のデータ。あれば変化を表示） }
 */
export function renderRun(result, opts = {}) {
  const box = h('div', { class: 'out' });
  box.append(h('div', { class: 'out-title' }, opts.title || '結果欄'));
  const logs = result.logs || [];
  if (!logs.length && !result.error) box.append(h('div', { class: 'out-empty' }, '（出力なし）'));
  for (const l of logs) {
    const tag = LEVEL_TAG[l.level];
    box.append(h('div', { class: `out-line ${l.level}` },
      l.side === 'server' ? h('span', { class: 'tag srv' }, 'サーバー') : null,
      tag && l.level !== 'info' ? h('span', { class: 'tag' }, tag) : null,
      l.text));
  }
  if (result.logsTruncated) box.append(h('div', { class: 'out-line note' }, '（出力が多すぎるため、ここまでにしました）'));
  if (result.asyncTimedOut) box.append(h('div', { class: 'out-line note' }, '（あとから動く処理が終わらなかったので、待つのをやめました）'));
  const wrap = h('div', null, box);
  if (result.error) wrap.append(renderError(result.error, opts.codeOf));
  if (result.messages && result.messages.length) {
    wrap.append(h('div', { class: 'msg-list' },
      h('div', { class: 'small faint' }, '画面上部のメッセージ（gs.addInfoMessage / gs.addErrorMessage）'),
      result.messages.map((m) => h('div', { class: `msg ${m.type}` }, m.text))));
  }
  if (result.aborted) wrap.append(h('div', { class: 'notice bad' }, '🛑 保存を中止しました（current.setAbortAction(true)）'));
  if (opts.dbBase && result.db) wrap.append(renderDbChanges(dbChanges(opts.dbBase, result.db)));
  if (opts.showForm && result.form) wrap.append(renderForm(result.form, { users: opts.users }));
  if (opts.consoleNote) wrap.append(h('div', { class: 'console-note' }, '※ 表示は、本物のブラウザのコンソールとは少し違うことがあります'));
  return wrap;
}

/** 判定結果（✅ 合格／❌ どこが違ったか）を表示する */
export function renderJudge(judged, opts = {}) {
  const wrap = h('div');
  if (judged.passed) wrap.append(h('div', { class: 'pass-banner' }, '✅ 合格！'));
  const list = h('div', { class: 'judge' });
  for (const r of judged.results) {
    const row = h('div', { class: `judge-row ${r.passed ? 'ok' : 'ng'}` }, `${r.passed ? '✅' : '❌'} ${r.label}`);
    if (!r.passed && r.detail) row.append(h('div', { class: 'd' }, r.detail));
    if (!r.passed && r.run && r.run !== judged.firstRun) {
      const det = h('details', null, h('summary', { class: 'small' }, 'この場面の出力を見る'), renderRun(r.run, { ...opts, title: 'この場面の結果' }));
      row.append(det);
    }
    list.append(row);
  }
  wrap.append(list);
  return wrap;
}
