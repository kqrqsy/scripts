import { describe, it, expect } from 'vitest';
import { gameDateOf, addDays, DAY_START_HOUR } from './gameDate.js';

describe('ゲーム上の日付（朝4時区切り）', () => {
  it('区切りは朝4時', () => {
    expect(DAY_START_HOUR).toBe(4);
  });
  it('12/12 の 3:59 は 12/11 扱い', () => {
    expect(gameDateOf(new Date(2026, 11, 12, 3, 59, 59))).toBe('2026-12-11');
  });
  it('12/12 の 4:00 から 12/12', () => {
    expect(gameDateOf(new Date(2026, 11, 12, 4, 0, 0))).toBe('2026-12-12');
  });
  it('23:59 はその日のまま', () => {
    expect(gameDateOf(new Date(2026, 11, 12, 23, 59))).toBe('2026-12-12');
  });
  it('0:00 は前の日', () => {
    expect(gameDateOf(new Date(2026, 11, 13, 0, 0))).toBe('2026-12-12');
  });
  it('月またぎ・年またぎ', () => {
    expect(gameDateOf(new Date(2027, 0, 1, 3, 0))).toBe('2026-12-31');
    expect(gameDateOf(new Date(2026, 2, 1, 1, 0))).toBe('2026-02-28');
    expect(gameDateOf(new Date(2028, 2, 1, 1, 0))).toBe('2028-02-29');
  });
  it('日付の足し引き', () => {
    expect(addDays('2026-12-12', -1)).toBe('2026-12-11');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(addDays('2026-12-12', -27)).toBe('2026-11-15');
  });
});
