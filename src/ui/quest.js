// クエスト本編（SPEC 3）：① 説明 → ② ミニ問題（3問）→ ③ コード課題 → クリア
import { h, clear, richText } from './dom.js';
import { highlightedCode } from '../editor/highlight.js';
import { renderMini } from './mini.js';
import { createTask } from './task.js';
import { renderRun } from './output.js';
import { openDialog, confirmDialog } from './dialog.js';
import { runInWorker } from '../runner/runCode.js';
import { findQuest, WORLDS } from '../content/index.js';
import { getState } from '../state.js';
import { isQuestUnlocked, questOrder } from '../game/unlock.js';
import { recordQuestClear, celebrate } from '../game/progress.js';
import { questKind, XP } from '../game/xp.js';
import { freshDb } from '../mock-servicenow/sampleData.js';
import { initialFormState } from '../mock-servicenow/gform.js';
import { lessonModeOf } from '../content/lessonMode.js';

const SN_NOTE = '本物とは細かい動きが違うことがあります。仕上げは PDI（個人用の開発インスタンス）で確認しよう。';

export function isServiceNowQuest(quest) {
  return quest.mode && quest.mode !== 'js';
}

/** 「本物との違い」と公式ドキュメントのリンク */
export function renderRealDiff(quest) {
  if (!quest.realDiff && !(quest.refs && quest.refs.length)) return null;
  const box = h('div', { class: 'realdiff' });
  if (quest.realDiff) {
    box.append(h('h4', null, '🔍 本物との違い'));
    const items = Array.isArray(quest.realDiff) ? quest.realDiff : [quest.realDiff];
    box.append(h('ul', null, items.map((t) => h('li', null, richText(t)))));
    box.append(h('div', { class: 'small muted', style: { marginTop: '4px' } }, SN_NOTE));
  }
  if (quest.refs && quest.refs.length) {
    box.append(h('h4', { style: { marginTop: '8px' } }, '📚 公式ドキュメント'));
    box.append(h('ul', { class: 'refs' }, quest.refs.map((u) => h('li', null, h('a', { href: u, target: '_blank', rel: 'noopener' }, u)))));
  }
  return box;
}

/** 説明カードの「▶ 動かす」 */
async function runLessonCode(card, quest) {
  const mode = lessonModeOf(card, quest);
  const run = card.run || {};
  const req = { mode, db: freshDb(), onChangeField: run.onChangeField };
  if (mode === 'ajax') {
    req.code = { include: card.includeCode || '', client: card.code };
    req.include = run.include || { name: '', clientCallable: true };
  } else if (mode === 'include') {
    req.code = { include: card.includeCode || '', server: card.code };
    req.include = run.include || { name: '', clientCallable: false };
  } else {
    req.code = card.code;
  }
  if (mode === 'client' || mode === 'ajax') {
    req.form = initialFormState(run.formValues || {});
    req.actions = run.actions || [{ type: 'load' }];
  }
  if (mode === 'br') req.br = run.br;
  const result = await runInWorker(req);
  return renderRun(result, {
    showForm: mode === 'client' || mode === 'ajax',
    users: freshDb().sys_user,
    consoleNote: mode === 'js',
    codeOf: (where) => (where === 'include' ? card.includeCode : card.code),
    dbBase: ['server', 'include', 'br'].includes(mode) ? freshDb() : null,
  });
}

function renderLessonCard(card, quest, { withRun = true } = {}) {
  const el = h('div');
  el.append(richText(card.text));
  if (card.includeCode) {
    el.append(h('div', { class: 'editor-label' }, 'Script Include（サーバー側）'), highlightedCode(card.includeCode));
    if (card.code) el.append(h('div', { class: 'editor-label' }, lessonModeOf(card, quest) === 'include' ? 'サーバー側スクリプト' : 'クライアントスクリプト（画面側）'));
  }
  if (card.code) el.append(highlightedCode(card.code));
  if (card.note) el.append(h('div', { class: 'small muted' }, richText(card.note)));
  if (withRun && card.code && card.runnable !== false) {
    const out = h('div');
    const btn = h('button', { class: 'btn small run' }, '▶ 動かす');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      clear(out).append(h('div', { class: 'small muted' }, '実行中…'));
      try {
        clear(out).append(await runLessonCode(card, quest));
      } finally {
        btn.disabled = false;
      }
    });
    el.append(btn, out);
  }
  return el;
}

/** 説明を見直すダイアログ */
function openLessonReview(quest) {
  const body = h('div', null, quest.lesson.map((c, i) => h('div', { class: 'card' }, h('div', { class: 'small faint' }, `説明 ${i + 1}`), renderLessonCard(c, quest, { withRun: false }))));
  const rd = renderRealDiff(quest);
  if (rd) body.append(rd);
  openDialog({ title: `📖 ${quest.title} の説明`, body, wide: true, buttons: [{ label: '閉じる', class: 'primary', value: true }] });
}

export function renderQuest(questId) {
  const found = findQuest(questId);
  const root = h('div');
  if (!found) {
    root.append(h('p', null, 'クエストが見つかりません。'), h('a', { href: '#/map' }, '地図に戻る'));
    return { el: root };
  }
  const { world, quest } = found;
  const cleared = getState().clearedQuests;
  if (!isQuestUnlocked(WORLDS, cleared, questId)) {
    root.append(h('div', { class: 'topbar' }, h('button', { class: 'back-btn', onclick: () => (location.hash = `#/world/${world.id}`) }, '←'), h('h1', null, quest.title)),
      h('div', { class: 'notice warn' }, '🔒 このクエストはまだ解放されていません。前のクエストをクリアしよう。'));
    return { el: root };
  }

  const s = { stage: 'lesson', lesson: 0, mini: 0, task: null, done: false };
  const stepper = h('div', { class: 'stepper' });
  const body = h('div');
  const kind = questKind(questId);
  root.append(
    h('div', { class: 'topbar' },
      h('button', { class: 'back-btn', 'aria-label': '戻る', onclick: () => (location.hash = `#/world/${world.id}`) }, '←'),
      h('h1', null, h('span', { class: 'small muted', style: { display: 'block', fontWeight: 400 } }, `${world.name}${kind === 'boss' ? '・ボス' : kind === 'final' ? '・最終決戦' : ''}`), quest.title),
      h('button', { class: 'btn small ghost', onclick: () => openLessonReview(quest) }, '📖 説明')),
    stepper,
    h('div', { class: 'goal' }, `🎯 ${quest.goal}`),
    body,
  );

  const drawStepper = () => {
    const order = ['lesson', 'mini', 'task'];
    const idx = s.stage === 'clear' ? 3 : order.indexOf(s.stage);
    clear(stepper);
    ['① 説明', '② ミニ問題', '③ コード課題'].forEach((t, i) => stepper.append(h('div', { class: i < idx ? 'done' : i === idx ? 'now' : '' }, t)));
  };

  const go = (stage) => {
    s.stage = stage;
    if (s.task && stage !== 'task') {
      s.task.destroy();
      s.task = null;
    }
    drawStepper();
    clear(body);
    window.scrollTo({ top: 0 });
    if (stage === 'lesson') drawLesson();
    if (stage === 'mini') drawMini();
    if (stage === 'task') drawTask();
  };

  function drawLesson() {
    const n = quest.lesson.length;
    const card = quest.lesson[s.lesson];
    const isLast = s.lesson === n - 1;
    body.append(h('div', { class: 'card lesson-card' }, h('div', { class: 'count' }, `説明 ${s.lesson + 1} / ${n}`), renderLessonCard(card, quest)));
    if (isLast && isServiceNowQuest(quest)) {
      const rd = renderRealDiff(quest);
      if (rd) body.append(rd);
    }
    if (isLast && quest.column) body.append(h('div', { class: 'notice info' }, h('b', null, `📝 コラム：${quest.column.title}`), richText(quest.column.text)));
    body.append(h('div', { class: 'row between' },
      h('button', { class: 'btn', disabled: s.lesson === 0, onclick: () => { s.lesson--; go('lesson'); } }, '← 前へ'),
      isLast
        ? h('button', { class: 'btn primary', onclick: () => go('mini') }, 'ミニ問題へ →')
        : h('button', { class: 'btn primary', onclick: () => { s.lesson++; go('lesson'); } }, '次へ →')));
  }

  function drawMini() {
    const m = quest.mini[s.mini];
    const isLast = s.mini === quest.mini.length - 1;
    const next = h('button', { class: 'btn primary block hidden', style: { marginTop: '12px' } }, isLast ? 'コード課題へ →' : '次の問題へ →');
    next.addEventListener('click', () => {
      if (isLast) go('task');
      else {
        s.mini++;
        go('mini');
      }
    });
    body.append(h('div', { class: 'card' },
      h('div', { class: 'count small faint' }, `ミニ問題 ${s.mini + 1} / ${quest.mini.length}`),
      renderMini(m, { onCorrect: () => next.classList.remove('hidden') }),
      next));
  }

  function drawTask() {
    if (isServiceNowQuest(quest)) body.append(h('div', { class: 'notice warn small' }, `⚠ 練習用の簡易版です。${SN_NOTE}`));
    s.task = createTask(quest.task, { mode: quest.mode, onComplete: finish });
    body.append(h('div', { class: 'card' }, s.task.el));
    if (isServiceNowQuest(quest)) {
      const rd = renderRealDiff(quest);
      if (rd) body.append(rd);
    }
  }

  function finish({ noHint, viewedAnswer }) {
    const res = recordQuestClear(questId, { noHint, viewedAnswer });
    s.done = true;
    go('clear');
    drawClear(res, { noHint, viewedAnswer });
    setTimeout(() => celebrate(res.change), 600);
  }

  function drawClear(res, { viewedAnswer }) {
    const order = questOrder(WORLDS);
    const nextId = order[order.indexOf(questId) + 1];
    const nextQ = nextId ? findQuest(nextId) : null;
    const card = h('div', { class: 'card clear-card' },
      h('div', { class: 'big' }, kind === 'final' ? '👑 最終決戦クリア！' : kind === 'boss' ? '⚔ ボス撃破！' : '🎉 クエストクリア！'),
      h('div', { class: 'muted' }, quest.title));
    if (res.first) {
      const base = XP[kind];
      card.append(h('div', { class: 'xp' }, `+${res.xp} XP`));
      const lines = [];
      if (viewedAnswer) lines.push(`答えを見たので半分（${base} → ${res.xp}）`);
      else lines.push(`クリア ${base} XP`);
      if (res.bonus) lines.push(`ノーヒントボーナス +${res.bonus} XP`);
      card.append(h('div', { class: 'small muted' }, lines.map((t) => h('div', null, t))));
    } else {
      card.append(h('div', { class: 'small muted', style: { margin: '10px 0' } }, '復習クリア！（経験値は初めてのクリアのときだけもらえます）'));
    }
    if (kind === 'boss' && nextQ) card.append(h('div', { class: 'notice ok' }, `🗺 新しい地域「${nextQ.world.name}」が解放されました！`));
    body.append(card);
    if (isServiceNowQuest(quest)) {
      const rd = renderRealDiff(quest);
      if (rd) body.append(rd);
    }
    body.append(h('div', { class: 'stack' },
      nextQ ? h('button', { class: 'btn primary block', onclick: () => (location.hash = `#/quest/${nextId}`) }, `次のクエストへ：${nextQ.quest.title} →`) : null,
      h('button', { class: 'btn block', onclick: () => (location.hash = '#/map') }, '🗺 地図に戻る')));
  }

  go('lesson');

  return {
    el: root,
    destroy() {
      if (s.task) s.task.destroy();
    },
    async confirmLeave() {
      if (s.done || s.stage === 'lesson') return true;
      return confirmDialog('クエストを中断しますか？', '途中までの進み具合は消えます（クリアした記録は残ります）。', '中断する');
    },
  };
}
