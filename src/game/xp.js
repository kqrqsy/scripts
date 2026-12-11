// 経験値（SPEC 4-1）
export const XP = {
  quest: 20,
  boss: 50,
  final: 100,
  noHintBonus: 5,
  daily: 15,
  dailyStreakBonus: 30,
  dailyStreakEvery: 7,
};

/** クエストIDから種類を判定する：'quest' | 'boss' | 'final' */
export function questKind(questId) {
  if (questId === 'final-boss') return 'final';
  if (questId.endsWith('-boss')) return 'boss';
  return 'quest';
}

/** クエストを初めてクリアしたときにもらえる XP */
export function questXp(questId, { noHint, viewedAnswer }) {
  const base = XP[questKind(questId)];
  if (viewedAnswer) return Math.floor(base / 2);
  return base + (noHint ? XP.noHintBonus : 0);
}

/** デイリーをクリアしたときにもらえる XP（newStreak はクリア後の連続日数） */
export function dailyXp(newStreak) {
  return XP.daily + (newStreak > 0 && newStreak % XP.dailyStreakEvery === 0 ? XP.dailyStreakBonus : 0);
}
