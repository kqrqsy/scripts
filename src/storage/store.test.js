import { describe, it, expect } from 'vitest';
import { defaultState, loadState, saveState, migrate, STORAGE_KEY } from './store.js';
import { exportJson, parseBackup } from './backup.js';

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

describe('保存', () => {
  it('キーは scriptquest:v1、schemaVersion を持つ', () => {
    expect(STORAGE_KEY).toBe('scriptquest:v1');
    expect(defaultState().schemaVersion).toBe(1);
  });
  it('保存して読み込むと元に戻る', () => {
    const s = memoryStorage();
    const state = defaultState();
    state.xp = 120;
    state.clearedQuests['w1-q1'] = { clearedAt: '2026-12-12', noHint: true, viewedAnswer: false };
    saveState(state, s);
    expect(loadState(s)).toEqual(state);
  });
  it('データがなければ初期状態', () => {
    expect(loadState(memoryStorage())).toEqual(defaultState());
  });
  it('壊れたデータでも初期状態で起動する', () => {
    const s = memoryStorage();
    s.setItem(STORAGE_KEY, '{こわれた');
    expect(loadState(s)).toEqual(defaultState());
  });
  it('足りない項目は初期値で補う', () => {
    const st = migrate({ schemaVersion: 1, xp: 50, settings: { fontSize: 'L' } });
    expect(st.xp).toBe(50);
    expect(st.settings.fontSize).toBe('L');
    expect(st.settings.symbolBar).toBe(true);
    expect(st.practice.ajax).toEqual({ include: '', client: '' });
    expect(st.daily.history).toEqual([]);
  });
  it('新しすぎる版のデータは読み込まない', () => {
    expect(() => migrate({ schemaVersion: 99 })).toThrow();
  });
});

describe('バックアップ', () => {
  it('書き出したデータを読み込むと元に戻る', () => {
    const state = defaultState();
    state.xp = 777;
    state.daily = { ...state.daily, streak: 3, bestStreak: 5, lastClearedGameDate: '2026-12-11', history: ['2026-12-11'] };
    state.practice.snippets = [{ name: 'テスト', mode: 'js', code: 'console.log(1);' }];
    expect(parseBackup(exportJson(state))).toEqual(state);
  });
  it('JSON でなければエラー', () => {
    expect(() => parseBackup('abc')).toThrow(/JSON/);
  });
  it('ほかのアプリのデータならエラー', () => {
    expect(() => parseBackup('{"foo":1}')).toThrow(/バックアップではない/);
  });
});
