import { describe, it, expect } from 'vitest';
import { hashString, buildDailyPool, pickDaily, applyDailyClear, currentStreak, findDailyItem } from './daily.js';

const worlds = [
  {
    id: 'w1',
    quests: [
      { id: 'w1-q1', mini: [{ q: 'a', daily: true }, { q: 'b' }, { q: 'c', daily: true }], task: { q: 't1', daily: false } },
      { id: 'w1-q2', mini: [{ q: 'd', daily: true }], task: { q: 't2', daily: true } },
    ],
  },
];

describe('デイリーの出題', () => {
  it('ハッシュは同じ文字列なら同じ値', () => {
    expect(hashString('2026-12-12')).toBe(hashString('2026-12-12'));
    expect(hashString('2026-12-12')).not.toBe(hashString('2026-12-13'));
  });
  it('クリア済みクエストの daily: true だけが候補', () => {
    expect(buildDailyPool(worlds, {})).toEqual([]);
    const pool = buildDailyPool(worlds, { 'w1-q1': {} });
    expect(pool.map((p) => p.ref)).toEqual(['w1-q1/mini/0', 'w1-q1/mini/2']);
    const pool2 = buildDailyPool(worlds, { 'w1-q1': {}, 'w1-q2': {} });
    expect(pool2.map((p) => p.ref)).toEqual(['w1-q1/mini/0', 'w1-q1/mini/2', 'w1-q2/mini/0', 'w1-q2/task']);
  });
  it('同じ日は同じ問題（開き直しても同じ）', () => {
    const pool = buildDailyPool(worlds, { 'w1-q1': {}, 'w1-q2': {} });
    const a = pickDaily(pool, '2026-12-12');
    const b = pickDaily(buildDailyPool(worlds, { 'w1-q1': {}, 'w1-q2': {} }), '2026-12-12');
    expect(a.ref).toBe(b.ref);
  });
  it('日によって問題が変わる', () => {
    const pool = buildDailyPool(worlds, { 'w1-q1': {}, 'w1-q2': {} });
    const refs = new Set();
    for (let d = 1; d <= 28; d++) refs.add(pickDaily(pool, `2026-12-${String(d).padStart(2, '0')}`).ref);
    expect(refs.size).toBeGreaterThan(1);
  });
  it('候補がなければ null', () => {
    expect(pickDaily([], '2026-12-12')).toBeNull();
  });
  it('ref から問題を探せる', () => {
    expect(findDailyItem(worlds, 'w1-q2/task').item.q).toBe('t2');
    expect(findDailyItem(worlds, 'w1-q1/mini/2').item.q).toBe('c');
  });
});

describe('連続日数', () => {
  it('初めてのクリアは 1 日目、15 XP', () => {
    const r = applyDailyClear({}, '2026-12-12');
    expect(r.daily.streak).toBe(1);
    expect(r.daily.bestStreak).toBe(1);
    expect(r.xp).toBe(15);
    expect(r.daily.history).toEqual(['2026-12-12']);
  });
  it('前日にクリアしていれば +1', () => {
    const r = applyDailyClear({ lastClearedGameDate: '2026-12-11', streak: 3, bestStreak: 5, history: [] }, '2026-12-12');
    expect(r.daily.streak).toBe(4);
    expect(r.daily.bestStreak).toBe(5);
  });
  it('1日あくと 1 から数え直す（最高記録は残る）', () => {
    const r = applyDailyClear({ lastClearedGameDate: '2026-12-10', streak: 6, bestStreak: 6, history: [] }, '2026-12-12');
    expect(r.daily.streak).toBe(1);
    expect(r.daily.bestStreak).toBe(6);
  });
  it('同じ日に2回目はもらえない', () => {
    const r = applyDailyClear({ lastClearedGameDate: '2026-12-12', streak: 2, bestStreak: 2, history: ['2026-12-12'] }, '2026-12-12');
    expect(r.already).toBe(true);
    expect(r.xp).toBe(0);
    expect(r.daily.streak).toBe(2);
  });
  it('7日連続で +30 ボーナス', () => {
    const r = applyDailyClear({ lastClearedGameDate: '2026-12-11', streak: 6, bestStreak: 6, history: [] }, '2026-12-12');
    expect(r.daily.streak).toBe(7);
    expect(r.xp).toBe(45);
  });
  it('年をまたいでも続く', () => {
    const r = applyDailyClear({ lastClearedGameDate: '2026-12-31', streak: 2, bestStreak: 2, history: [] }, '2027-01-01');
    expect(r.daily.streak).toBe(3);
  });
  it('表示用の今の連続日数（途切れていたら 0）', () => {
    const d = { lastClearedGameDate: '2026-12-11', streak: 4 };
    expect(currentStreak(d, '2026-12-11')).toBe(4);
    expect(currentStreak(d, '2026-12-12')).toBe(4);
    expect(currentStreak(d, '2026-12-13')).toBe(0);
    expect(currentStreak({}, '2026-12-13')).toBe(0);
  });
});
