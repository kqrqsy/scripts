// コード課題（SPEC 3 ③）
// ・最初のコード（ひな形）あり。書いて ▶実行 → 自動判定
// ・ヒントは2段階。使うと「ノーヒントボーナス」はなし
// ・3回不正解すると「答えを見る」が解放。答えを見たら獲得経験値は半分
// ・最終決戦のように、いくつかのパート（parts）に分かれた課題にも対応する
import { h, clear, richText } from './dom.js';
import { createEditor } from '../editor/codemirror.js';
import { highlightedCode } from '../editor/highlight.js';
import { runInWorker } from '../runner/runCode.js';
import { judgePart, editorsOf, globalsText } from '../runner/judge.js';
import { renderRun, renderJudge, errorLineOf } from './output.js';
import { freshDb } from '../mock-servicenow/sampleData.js';
import { labelOf } from '../mock-servicenow/gform.js';

export const ANSWER_UNLOCK_FAILS = 3;

export const EDITOR_LABEL = {
  main: 'コード',
  include: 'Script Include（サーバー側）',
  client: 'クライアントスクリプト（画面側）',
  server: 'サーバー側スクリプト',
};
const MODE_NAME = {
  js: 'JavaScript',
  client: '画面側（クライアントスクリプト）',
  ajax: 'GlideAjax（画面側 ＋ Script Include）',
  server: 'サーバー側（Scripts - Background のイメージ）',
  include: 'Script Include ＋ サーバー側スクリプト',
  br: 'Business Rule',
};
const BR_WHEN = { before: 'before（保存の前）', after: 'after（保存のあと）' };
const BR_OP = { insert: 'insert（新規作成）', update: 'update（更新）' };

function starterOf(part, key) {
  const s = part.starter;
  if (typeof s === 'string') return key === 'main' ? s : '';
  return (s && s[key]) || '';
}

function answerOf(part, key) {
  const a = part.answer;
  if (typeof a === 'string') return key === 'main' ? a : '';
  return (a && a[key]) || '';
}

/** 設定の表示（BR のタイミング、onChange の対象など） */
function settingsInfo(part) {
  const items = [];
  if (part.mode === 'br' && part.br) {
    items.push(`テーブル：${part.br.table}`, `タイミング：${BR_WHEN[part.br.when] || part.br.when}`, `操作：${BR_OP[part.br.operation] || part.br.operation}`);
  }
  if ((part.mode === 'client' || part.mode === 'ajax') && part.onChangeField) {
    items.push(`onChange の対象の欄：${part.onChangeField}（${labelOf(part.onChangeField)}）`);
  }
  if (!items.length) return null;
  return h('div', { class: 'small muted', style: { margin: '4px 0' } }, items.map((t) => h('div', null, `⚙ ${t}`)));
}

/**
 * コード課題を作る。
 * opts: { mode（クエストの mode）, onComplete({ noHint, viewedAnswer }), showHints = true }
 * 戻り値：{ el, destroy, state }
 */
export function createTask(task, opts = {}) {
  const parts = (task.parts || [task]).map((p) => ({ ...p, mode: p.mode || task.mode || opts.mode || 'js' }));
  const multi = Boolean(task.parts);
  const st = { hintsShown: 0, fails: 0, viewedAnswer: false, passed: parts.map(() => false), completed: false };
  const editors = [];
  const users = freshDb().sys_user;
  const root = h('div', { class: 'task' });

  root.append(h('div', { class: 'task-q' }, richText(task.q)));

  const partViews = parts.map((part, pi) => {
    const sec = h('div', { class: multi ? 'card' : '' });
    const statusChip = h('span', { class: 'chip' }, '未合格');
    if (multi) {
      sec.append(h('div', { class: 'part-head' }, h('span', { class: 'num' }, String(pi + 1)), h('b', { style: { flex: 1 } }, part.title || ''), statusChip));
      if (part.q) sec.append(richText(part.q));
    }
    sec.append(h('div', { class: 'small faint' }, `種類：${MODE_NAME[part.mode] || part.mode}`));
    const info = settingsInfo(part);
    if (info) sec.append(info);

    // コードの状態
    const codeState = {};
    const eds = {};
    // Script Include の設定（名前・Client callable）
    if (part.mode === 'ajax' || part.mode === 'include') {
      codeState.includeName = (part.include && part.include.name) || '';
      codeState.clientCallable = Boolean(part.include && part.include.clientCallable);
      const nameInput = h('input', { type: 'text', value: codeState.includeName, autocapitalize: 'off', autocorrect: 'off', spellcheck: false, oninput: (e) => (codeState.includeName = e.target.value.trim()) });
      const cb = h('input', { type: 'checkbox', checked: codeState.clientCallable, onchange: (e) => (codeState.clientCallable = e.target.checked) });
      sec.append(h('div', { class: 'card', style: { background: 'var(--bg3)', padding: '10px', marginTop: '8px' } },
        h('div', { class: 'small muted', style: { marginBottom: '4px' } }, 'Script Include の設定'),
        h('label', { class: 'field' }, h('span', null, '名前（Name）'), nameInput),
        h('label', { class: 'check-row' }, cb, h('span', null, 'Client callable（クライアントから呼べるようにする）'))));
      eds.nameInput = nameInput;
      eds.cb = cb;
    }
    for (const key of editorsOf(part.mode)) {
      const doc = starterOf(part, key);
      codeState[key] = doc;
      sec.append(h('div', { class: 'editor-label' }, `✎ ${EDITOR_LABEL[key]}`));
      const box = h('div', { class: 'editor-box' });
      sec.append(box);
      const ed = createEditor(box, { doc, label: EDITOR_LABEL[key], onChange: (v) => (codeState[key] = v) });
      eds[key] = ed;
      editors.push(ed);
    }

    const runBtn = h('button', { class: 'btn run' }, '▶ 実行');
    const resetBtn = h('button', { class: 'btn small ghost' }, '最初のコードに戻す');
    const result = h('div');
    sec.append(h('div', { class: 'task-actions' }, runBtn, resetBtn), result);

    resetBtn.addEventListener('click', () => {
      for (const key of editorsOf(part.mode)) eds[key].setValue(starterOf(part, key));
      clear(result);
    });

    runBtn.addEventListener('click', async () => {
      runBtn.disabled = true;
      runBtn.textContent = '実行中…';
      clear(result);
      for (const key of editorsOf(part.mode)) eds[key].markErrorLine(null);
      try {
        const judged = await judgePart(part, codeStateForRun(), runInWorker);
        const codeOf = (where) => (where && codeState[where] !== undefined ? codeState[where] : codeState.main ?? '');
        const runOpts = {
          codeOf,
          users,
          showForm: part.mode === 'client' || part.mode === 'ajax',
          consoleNote: part.mode === 'js',
          dbBase: ['server', 'include', 'br'].includes(part.mode) ? freshDb() : null,
        };
        if (judged.firstRun) {
          const title = judged.firstGlobals ? `結果欄（${globalsText(judged.firstGlobals)} のとき）` : '結果欄';
          result.append(renderRun(judged.firstRun, { ...runOpts, title }));
          const err = judged.firstRun.error;
          if (err) {
            const line = errorLineOf(err, codeOf);
            const key = err.where && eds[err.where] ? err.where : 'main';
            if (line && eds[key]) eds[key].markErrorLine(line);
          }
        }
        result.append(renderJudge(judged, runOpts));
        if (judged.passed) {
          st.passed[pi] = true;
          statusChip.className = 'chip green';
          statusChip.textContent = '✅ 合格';
        } else {
          st.fails++;
          updateHelp();
        }
        if (st.passed.every(Boolean) && !st.completed) {
          st.completed = true;
          if (opts.onComplete) {
            const done = h('button', { class: 'btn primary block', style: { marginTop: '8px' } }, multi ? '🏰 すべての条件を満たした！クリアへ' : '🎉 クリアへ進む');
            done.addEventListener('click', () => opts.onComplete({ noHint: st.hintsShown === 0, viewedAnswer: st.viewedAnswer }));
            result.append(done);
          }
        }
      } finally {
        runBtn.disabled = false;
        runBtn.textContent = '▶ 実行';
      }
    });

    function codeStateForRun() {
      if (part.mode === 'ajax' || part.mode === 'include') return { ...codeState };
      return codeState.main;
    }

    return { part, sec, eds, codeState };
  });
  partViews.forEach((v) => root.append(v.sec));

  // ---- ヒントと答え ----
  const help = h('div', { class: 'card', style: { marginTop: '12px' } });
  const hints = task.hints || [];
  const hintArea = h('div');
  const hintBtn = h('button', { class: 'btn small' });
  const answerBtn = h('button', { class: 'btn small' });
  const answerArea = h('div');
  help.append(h('div', { class: 'row' }, hintBtn, answerBtn), hintArea, answerArea);
  if (opts.showHelp !== false && (hints.length || parts.some((p) => p.answer))) root.append(help);

  function updateHelp() {
    hintBtn.textContent = st.hintsShown >= hints.length ? 'ヒントはここまで' : `💡 ヒント（${st.hintsShown + 1}/${hints.length}）`;
    hintBtn.disabled = st.hintsShown >= hints.length;
    hintBtn.classList.toggle('hidden', hints.length === 0);
    const left = ANSWER_UNLOCK_FAILS - st.fails;
    if (st.viewedAnswer) {
      answerBtn.textContent = '答えを表示中';
      answerBtn.disabled = true;
    } else if (left > 0) {
      answerBtn.textContent = `🔒 答えを見る（あと${left}回まちがえると解放）`;
      answerBtn.disabled = true;
    } else {
      answerBtn.textContent = '👀 答えを見る（経験値が半分になります）';
      answerBtn.disabled = false;
    }
  }
  hintBtn.addEventListener('click', () => {
    if (st.hintsShown >= hints.length) return;
    hintArea.append(h('div', { class: 'hint-box' }, h('b', null, `ヒント${st.hintsShown + 1}：`), richText(hints[st.hintsShown])));
    st.hintsShown++;
    updateHelp();
  });
  answerBtn.addEventListener('click', () => {
    st.viewedAnswer = true;
    updateHelp();
    partViews.forEach((v, pi) => {
      const box = h('div', { class: 'answer-box' }, h('b', null, multi ? `答え（${pi + 1}. ${v.part.title || ''}）` : '答え'));
      for (const key of editorsOf(v.part.mode)) {
        const code = answerOf(v.part, key);
        if (!code) continue;
        if (editorsOf(v.part.mode).length > 1) box.append(h('div', { class: 'editor-label' }, EDITOR_LABEL[key]));
        box.append(highlightedCode(code));
      }
      if (v.part.answerNote) box.append(richText(v.part.answerNote));
      const put = h('button', { class: 'btn small' }, '答えを入力欄に入れる');
      put.addEventListener('click', () => {
        for (const key of editorsOf(v.part.mode)) {
          const code = answerOf(v.part, key);
          if (code) v.eds[key].setValue(code);
        }
        if (v.part.answerInclude) {
          if (v.eds.nameInput) {
            v.eds.nameInput.value = v.part.answerInclude.name;
            v.codeState.includeName = v.part.answerInclude.name;
          }
          if (v.eds.cb) {
            v.eds.cb.checked = v.part.answerInclude.clientCallable;
            v.codeState.clientCallable = v.part.answerInclude.clientCallable;
          }
        }
      });
      box.append(put);
      answerArea.append(box);
    });
  });
  updateHelp();

  return {
    el: root,
    state: st,
    destroy() {
      editors.forEach((e) => e.destroy());
    },
  };
}
