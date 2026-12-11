// 問題データ（ワールドごとに1ファイル）。SPEC 9
import w1 from './worlds/w1.json';
import w2 from './worlds/w2.json';
import w3 from './worlds/w3.json';
import w4 from './worlds/w4.json';
import w5 from './worlds/w5.json';
import w6 from './worlds/w6.json';
import w7 from './worlds/w7.json';
import finalWorld from './worlds/final.json';

export const WORLDS = [w1, w2, w3, w4, w5, w6, w7, finalWorld];

export function findQuest(questId) {
  for (const w of WORLDS) {
    const q = w.quests.find((x) => x.id === questId);
    if (q) return { world: w, quest: q };
  }
  return null;
}

export function findWorld(worldId) {
  return WORLDS.find((w) => w.id === worldId) || null;
}

export const TOTAL_QUESTS = WORLDS.reduce((n, w) => n + w.quests.length, 0);
