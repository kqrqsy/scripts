// レベルの計算（SPEC 4-2）
import { titleForLevel } from './titles.js';

export const MAX_LEVEL = 20;

/** Lv n → n+1 に必要な XP */
export function xpToNext(level) {
  return 40 + 10 * (level - 1);
}

/** その Lv に到達するのに必要な累計 XP */
export function totalXpForLevel(level) {
  let total = 0;
  for (let n = 1; n < level; n++) total += xpToNext(n);
  return total;
}

/** 累計 XP から、レベル・称号・次のレベルまでの進み具合を求める */
export function levelInfo(xp) {
  let level = 1;
  while (level < MAX_LEVEL && xp >= totalXpForLevel(level + 1)) level++;
  const base = totalXpForLevel(level);
  if (level >= MAX_LEVEL) {
    return { level, title: titleForLevel(level), xpIntoLevel: xp - base, xpForNext: null, progress: 1 };
  }
  const need = xpToNext(level);
  return {
    level,
    title: titleForLevel(level),
    xpIntoLevel: xp - base,
    xpForNext: need,
    progress: (xp - base) / need,
  };
}
