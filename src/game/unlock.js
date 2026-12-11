// クエストの解放ルール（SPEC 2）
// ・ワールド内のクエストは順番に解放
// ・W(n) のボスをクリアすると W(n+1) が解放（＝全クエストを並べた順で、ひとつ前をクリアしていれば解放）

/** 全クエストのIDを、遊ぶ順に並べた配列 */
export function questOrder(worlds) {
  return worlds.flatMap((w) => w.quests.map((q) => q.id));
}

export function isCleared(cleared, questId) {
  return Boolean(cleared && cleared[questId]);
}

/** そのクエストが遊べるか */
export function isQuestUnlocked(worlds, cleared, questId) {
  const order = questOrder(worlds);
  const i = order.indexOf(questId);
  if (i < 0) return false;
  if (i === 0) return true;
  return isCleared(cleared, order[i - 1]) || isCleared(cleared, questId);
}

/** ワールドの状態：'locked'（🔒）| 'progress'（▶）| 'cleared'（✅） */
export function worldStatus(worlds, cleared, world) {
  const done = world.quests.filter((q) => isCleared(cleared, q.id)).length;
  if (done === world.quests.length) return 'cleared';
  if (!isQuestUnlocked(worlds, cleared, world.quests[0].id)) return 'locked';
  return 'progress';
}

export function worldProgress(cleared, world) {
  return { done: world.quests.filter((q) => isCleared(cleared, q.id)).length, total: world.quests.length };
}
