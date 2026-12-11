// XP をもらう・クエストをクリアする処理
import { getState, updateState } from '../state.js';
import { levelInfo } from './levels.js';
import { questXp, XP } from './xp.js';
import { gameDateOf } from './gameDate.js';
import { showLevelUp } from '../ui/dialog.js';

/** XP を足す（mutate で、ほかの記録も同時に書き換えられる）。レベルの前後を返す */
export function addXp(amount, mutate) {
  const before = levelInfo(getState().xp);
  updateState((s) => {
    s.xp += amount;
    if (mutate) mutate(s);
  });
  const after = levelInfo(getState().xp);
  return { before, after, leveledUp: after.level > before.level };
}

/** レベルが上がっていたら演出を出す */
export async function celebrate(change) {
  if (change && change.leveledUp) {
    await showLevelUp(change.after.level, change.after.title, change.after.title !== change.before.title);
  }
}

/**
 * クエストのクリアを記録する。初めてのクリアなら XP をもらう（再挑戦ではもらえない）
 * 戻り値：{ first, xp, bonus, change }
 */
export function recordQuestClear(questId, { noHint, viewedAnswer }) {
  if (getState().clearedQuests[questId]) return { first: false, xp: 0, bonus: 0, change: null };
  const xp = questXp(questId, { noHint, viewedAnswer });
  const gotBonus = Boolean(noHint && !viewedAnswer);
  const change = addXp(xp, (s) => {
    s.clearedQuests[questId] = { clearedAt: gameDateOf(), noHint: gotBonus, viewedAnswer: Boolean(viewedAnswer) };
  });
  return { first: true, xp, bonus: gotBonus ? XP.noHintBonus : 0, change };
}
