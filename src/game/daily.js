// デイリークエスト（SPEC 4-4・4-5）
import { addDays } from './gameDate.js';
import { dailyXp } from './xp.js';

/** 文字列から 32bit のハッシュ値を作る（FNV-1a）。同じ文字列なら必ず同じ値 */
export function hashString(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/**
 * デイリーの出題候補を作る。クリア済みクエストの、`daily: true` が付いた問題だけ。
 * ref は 'w1-q1/mini/0' や 'w1-q2/task' のような、問題を特定する文字列。
 */
export function buildDailyPool(worlds, cleared) {
  const pool = [];
  for (const w of worlds) {
    for (const q of w.quests) {
      if (!cleared || !cleared[q.id]) continue;
      (q.mini || []).forEach((m, i) => {
        if (m.daily) pool.push({ ref: `${q.id}/mini/${i}`, questId: q.id, kind: 'mini', item: m });
      });
      if (q.task && q.task.daily) pool.push({ ref: `${q.id}/task`, questId: q.id, kind: 'task', item: q.task });
    }
  }
  return pool;
}

/** その日の問題を選ぶ。日付の文字列から作ったハッシュで決めるので、同じ日・同じ候補なら同じ問題 */
export function pickDaily(pool, gameDate) {
  if (!pool.length) return null;
  return pool[hashString(`scriptquest:${gameDate}`) % pool.length];
}

/** ref から問題を探す */
export function findDailyItem(worlds, ref) {
  const [questId, kind, index] = ref.split('/');
  for (const w of worlds) {
    const q = w.quests.find((x) => x.id === questId);
    if (!q) continue;
    if (kind === 'mini' && q.mini && q.mini[Number(index)]) return { ref, questId, kind, item: q.mini[Number(index)] };
    if (kind === 'task' && q.task) return { ref, questId, kind, item: q.task };
  }
  return null;
}

/** 今の連続日数（前日も今日もクリアしていなければ、途切れているので 0） */
export function currentStreak(daily, today) {
  if (!daily || !daily.lastClearedGameDate) return 0;
  if (daily.lastClearedGameDate === today || daily.lastClearedGameDate === addDays(today, -1)) return daily.streak;
  return 0;
}

/**
 * デイリーをクリアしたときの記録の更新。
 * 前日（ゲーム上の日付）にクリアしていれば +1、していなければ 1 から数え直す。
 * 戻り値：{ daily: 新しい記録, xp: もらえる XP, already: 今日はもうクリア済みか }
 */
export function applyDailyClear(daily, today) {
  const d = { lastClearedGameDate: null, streak: 0, bestStreak: 0, history: [], ...daily };
  if (d.lastClearedGameDate === today) return { daily: d, xp: 0, already: true };
  const streak = d.lastClearedGameDate === addDays(today, -1) ? d.streak + 1 : 1;
  const history = [...d.history.filter((x) => x !== today), today].slice(-400);
  return {
    daily: { ...d, lastClearedGameDate: today, streak, bestStreak: Math.max(d.bestStreak, streak), history },
    xp: dailyXp(streak),
    already: false,
  };
}
