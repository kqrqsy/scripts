import { describe, it, expect } from 'vitest';
import { xpToNext, totalXpForLevel, levelInfo, MAX_LEVEL } from './levels.js';
import { titleForLevel } from './titles.js';

describe('レベル', () => {
  it('Lv n → n+1 に必要な XP = 40 + 10(n-1)', () => {
    expect(xpToNext(1)).toBe(40);
    expect(xpToNext(2)).toBe(50);
    expect(xpToNext(19)).toBe(220);
  });
  it('到達に必要な累計 XP（SPEC 4-2 の表）', () => {
    const table = { 1: 0, 2: 40, 3: 90, 4: 150, 5: 220, 6: 300, 7: 390, 8: 490, 9: 600, 10: 720,
      11: 850, 12: 990, 13: 1140, 14: 1300, 15: 1470, 16: 1650, 17: 1840, 18: 2040, 19: 2250, 20: 2470 };
    for (const [lv, xp] of Object.entries(table)) expect(totalXpForLevel(Number(lv))).toBe(xp);
  });
  it('XP からレベルを求める', () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(39).level).toBe(1);
    expect(levelInfo(40).level).toBe(2);
    expect(levelInfo(89).level).toBe(2);
    expect(levelInfo(90).level).toBe(3);
    expect(levelInfo(2469).level).toBe(19);
    expect(levelInfo(2470).level).toBe(20);
  });
  it('最大は Lv20（それ以上 XP があっても 20）', () => {
    expect(MAX_LEVEL).toBe(20);
    const info = levelInfo(99999);
    expect(info.level).toBe(20);
    expect(info.xpForNext).toBeNull();
    expect(info.progress).toBe(1);
  });
  it('次のレベルまでの進み具合', () => {
    const info = levelInfo(65); // Lv2（40）〜Lv3（90）
    expect(info.level).toBe(2);
    expect(info.xpIntoLevel).toBe(25);
    expect(info.xpForNext).toBe(50);
    expect(info.progress).toBeCloseTo(0.5);
  });
  it('クエストをすべて終えると Lv12〜13（1,010〜1,190 XP）', () => {
    expect(levelInfo(1010).level).toBe(12);
    expect(levelInfo(1190).level).toBe(13);
  });
});

describe('称号', () => {
  it('レベルで変わる', () => {
    expect(titleForLevel(1)).toBe('見習い冒険者');
    expect(titleForLevel(2)).toBe('見習い冒険者');
    expect(titleForLevel(3)).toBe('村のスクリプト見習い');
    expect(titleForLevel(7)).toBe('森を抜けし者');
    expect(titleForLevel(8)).toBe('洞窟の探索者');
    expect(titleForLevel(12)).toBe('城下町の書記官');
    expect(titleForLevel(19)).toBe('王城の技師');
    expect(titleForLevel(20)).toBe('CAD候補生');
  });
});
