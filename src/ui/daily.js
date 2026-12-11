// デイリー画面（SPEC 4-4・4-5）：1日1問のお題、連続日数
import { h, clear } from './dom.js';
import { getState, updateState } from '../state.js';
import { WORLDS, findQuest } from '../content/index.js';
import { gameDateOf } from '../game/gameDate.js';
import { buildDailyPool, pickDaily, findDailyItem, applyDailyClear, currentStreak } from '../game/daily.js';
import { addXp, celebrate } from '../game/progress.js';
import { XP } from '../game/xp.js';
import { renderMini } from './mini.js';
import { createTask } from './task.js';

/** 今日の問題（その日に一度選んだら、同じ日は同じ問題） */
export function todaysItem(today) {
  const st = getState();
  const pick = st.daily.todayPick;
  if (pick && pick.date === today) {
    const found = findDailyItem(WORLDS, pick.ref);
    if (found) return found;
  }
  const chosen = pickDaily(buildDailyPool(WORLDS, st.clearedQuests), today);
  if (!chosen) return null;
  updateState((s) => (s.daily.todayPick = { date: today, ref: chosen.ref }), { quiet: true });
  return chosen;
}

export function renderDaily() {
  const root = h('div');
  let task = null;

  const draw = () => {
    if (task) {
      task.destroy();
      task = null;
    }
    clear(root);
    const st = getState();
    const today = gameDateOf();
    const streak = currentStreak(st.daily, today);
    const doneToday = st.daily.lastClearedGameDate === today;

    root.append(h('h1', { class: 'page-title' }, '📅 デイリー'));
    root.append(h('p', { class: 'page-sub' }, `今日（${today.replace(/-/g, '/')}）の1問。1日の区切りは朝4:00です。`));
    const streakEl = h('div', { class: 'v' }, `🔥 ${streak}日`);
    const bestEl = h('div', { class: 'v' }, `${st.daily.bestStreak || 0}日`);
    root.append(h('div', { class: 'stats' },
      h('div', { class: 'stat' }, streakEl, h('div', { class: 'k' }, '連続（今）')),
      h('div', { class: 'stat' }, bestEl, h('div', { class: 'k' }, '連続（最高）'))));

    const item = todaysItem(today);
    if (!item) {
      root.append(h('div', { class: 'card center' },
        h('p', null, 'デイリーは、クリアしたクエストから出題されます。'),
        h('p', null, h('b', null, 'まず w1-q1「はじめての呪文」をクリアしよう！')),
        h('button', { class: 'btn primary', onclick: () => (location.hash = '#/quest/w1-q1') }, 'はじめての呪文へ →')));
      return;
    }
    const q = findQuest(item.questId);
    const card = h('div', { class: 'card' },
      h('div', { class: 'small faint' }, `出題：${q ? `${q.world.name}「${q.quest.title}」` : item.questId}より`));
    const doneNotice = () => h('div', { class: 'notice ok' }, '✅ 今日のデイリーはクリア済み！ 次の問題は、明日の朝4:00に変わります。下の問題は復習として解けます（経験値はもらえません）。');
    const notice = doneToday
      ? doneNotice()
      : h('div', { class: 'notice info small' }, `クリアで +${XP.daily} XP。${XP.dailyStreakEvery}日連続ごとに +${XP.dailyStreakBonus} XP のボーナス！`);
    root.append(notice);
    const onCleared = () => {
      if (getState().daily.lastClearedGameDate === today) return;
      const r = applyDailyClear(getState().daily, today);
      if (r.already) return;
      const change = addXp(r.xp, (s) => {
        s.daily = { ...s.daily, ...r.daily };
      });
      const bonus = r.xp > XP.daily;
      streakEl.textContent = `🔥 ${r.daily.streak}日`;
      bestEl.textContent = `${r.daily.bestStreak}日`;
      notice.replaceWith(doneNotice());
      root.prepend(h('div', { class: 'card clear-card' },
        h('div', { class: 'big' }, '🌅 デイリークリア！'),
        h('div', { class: 'xp' }, `+${r.xp} XP`),
        h('div', { class: 'small muted' }, `連続 ${r.daily.streak} 日目${bonus ? `（${XP.dailyStreakEvery}日連続ボーナス +${XP.dailyStreakBonus}！）` : ''}`)));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => celebrate(change), 600);
    };
    if (item.kind === 'mini') {
      card.append(renderMini(item.item, { onCorrect: onCleared }));
    } else {
      task = createTask(item.item, { mode: q ? q.quest.mode : 'js', onComplete: onCleared });
      card.append(task.el);
    }
    root.append(card);
  };
  draw();
  return {
    el: root,
    destroy() {
      if (task) task.destroy();
    },
  };
}
