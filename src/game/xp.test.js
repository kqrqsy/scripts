import { describe, it, expect } from 'vitest';
import { questKind, questXp, dailyXp } from './xp.js';

describe('経験値', () => {
  it('クエストの種類', () => {
    expect(questKind('w1-q1')).toBe('quest');
    expect(questKind('w3-boss')).toBe('boss');
    expect(questKind('final-boss')).toBe('final');
  });
  it('通常 20 / ボス 50 / 最終決戦 100、ノーヒントで +5', () => {
    expect(questXp('w1-q1', { noHint: false, viewedAnswer: false })).toBe(20);
    expect(questXp('w1-q1', { noHint: true, viewedAnswer: false })).toBe(25);
    expect(questXp('w1-boss', { noHint: false, viewedAnswer: false })).toBe(50);
    expect(questXp('w1-boss', { noHint: true, viewedAnswer: false })).toBe(55);
    expect(questXp('final-boss', { noHint: true, viewedAnswer: false })).toBe(105);
  });
  it('答えを見たら半分（ノーヒントボーナスもなし）', () => {
    expect(questXp('w1-q1', { noHint: true, viewedAnswer: true })).toBe(10);
    expect(questXp('w2-boss', { noHint: false, viewedAnswer: true })).toBe(25);
    expect(questXp('final-boss', { noHint: false, viewedAnswer: true })).toBe(50);
  });
  it('デイリーは 15、7日連続ごとに +30', () => {
    expect(dailyXp(1)).toBe(15);
    expect(dailyXp(6)).toBe(15);
    expect(dailyXp(7)).toBe(45);
    expect(dailyXp(8)).toBe(15);
    expect(dailyXp(14)).toBe(45);
  });
});
