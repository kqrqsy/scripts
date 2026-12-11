import { describe, it, expect } from 'vitest';
import { bracketHint, stripComments, printedLines, deepEqual } from './judge.js';

describe('判定の道具', () => {
  it('コメントを取り除く（文字列の中は残す）', () => {
    expect(stripComments('a // b\nc /* d */ e "// f"')).toBe('a \nc  e "// f"');
  });
  it('かっこの数のヒント', () => {
    expect(bracketHint('while (true) {')).toContain('{');
    expect(bracketHint('console.log("a";')).toContain('(');
    expect(bracketHint('console.log("(");')).toBeNull();
    expect(bracketHint('if (a) { b(); }')).toBeNull();
  });
  it('表示された行（改行は分ける）', () => {
    expect(printedLines({ logs: [{ level: 'log', text: 'a\nb' }, { level: 'note', text: 'x' }, { level: 'info', text: 'c' }] })).toEqual(['a', 'b', 'c']);
  });
  it('深い比較', () => {
    expect(deepEqual({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })).toBe(true);
    expect(deepEqual([1, 2], [2, 1])).toBe(false);
    expect(deepEqual(NaN, NaN)).toBe(true);
    expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  });
});
