import { describe, it, expect } from 'vitest';
import { isQuestUnlocked, worldStatus, questOrder } from './unlock.js';

const worlds = [
  { id: 'w1', quests: [{ id: 'w1-q1' }, { id: 'w1-q2' }, { id: 'w1-boss' }] },
  { id: 'w2', quests: [{ id: 'w2-q1' }, { id: 'w2-boss' }] },
  { id: 'final', quests: [{ id: 'final-boss' }] },
];
const c = (...ids) => Object.fromEntries(ids.map((id) => [id, { clearedAt: '2026-12-12' }]));

describe('解放ルール', () => {
  it('並び順', () => {
    expect(questOrder(worlds)).toEqual(['w1-q1', 'w1-q2', 'w1-boss', 'w2-q1', 'w2-boss', 'final-boss']);
  });
  it('最初は w1-q1 だけ', () => {
    expect(isQuestUnlocked(worlds, {}, 'w1-q1')).toBe(true);
    expect(isQuestUnlocked(worlds, {}, 'w1-q2')).toBe(false);
    expect(isQuestUnlocked(worlds, {}, 'w2-q1')).toBe(false);
  });
  it('ワールド内は順番に解放', () => {
    expect(isQuestUnlocked(worlds, c('w1-q1'), 'w1-q2')).toBe(true);
    expect(isQuestUnlocked(worlds, c('w1-q1'), 'w1-boss')).toBe(false);
  });
  it('ボスをクリアすると次のワールドが解放', () => {
    expect(isQuestUnlocked(worlds, c('w1-q1', 'w1-q2'), 'w2-q1')).toBe(false);
    expect(isQuestUnlocked(worlds, c('w1-q1', 'w1-q2', 'w1-boss'), 'w2-q1')).toBe(true);
  });
  it('ワールドの状態', () => {
    expect(worldStatus(worlds, {}, worlds[0])).toBe('progress');
    expect(worldStatus(worlds, {}, worlds[1])).toBe('locked');
    expect(worldStatus(worlds, c('w1-q1', 'w1-q2', 'w1-boss'), worlds[0])).toBe('cleared');
    expect(worldStatus(worlds, c('w1-q1', 'w1-q2', 'w1-boss'), worlds[1])).toBe('progress');
  });
});
