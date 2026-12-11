// 問題データの確認：形がそろっているか、模範解答が合格し、ひな形のままでは不合格になるか
import { describe, it, expect } from 'vitest';
import { WORLDS } from './index.js';
import { judgePart } from '../runner/judge.js';
import { execute } from '../runner/engine.js';
import { freshDb } from '../mock-servicenow/sampleData.js';
import { initialFormState } from '../mock-servicenow/gform.js';
import { lessonModeOf } from './lessonMode.js';
import { questXp } from '../game/xp.js';

const run = (req) => execute(req);
const MODES = ['js', 'client', 'server', 'br', 'ajax', 'include'];

function partsOf(quest) {
  const t = quest.task;
  return (t.parts || [t]).map((p) => ({ ...p, mode: p.mode || t.mode || quest.mode }));
}
function codeStateOf(part, which) {
  const v = part[which];
  if (part.mode === 'ajax' || part.mode === 'include') {
    const inc = which === 'answer' && part.answerInclude ? part.answerInclude : part.include || {};
    return { ...(typeof v === 'object' ? v : {}), includeName: inc.name, clientCallable: inc.clientCallable };
  }
  return v;
}

for (const world of WORLDS) {
  describe(`${world.id} ${world.name}`, () => {
    it('ワールドの形', () => {
      expect(world.name).toBeTruthy();
      expect(world.theme).toBeTruthy();
      expect(world.quests.length).toBeGreaterThan(0);
    });
    for (const quest of world.quests) {
      describe(`${quest.id} ${quest.title}`, () => {
        it('クエストの形', () => {
          expect(quest.id.startsWith(world.id === 'final' ? 'final' : world.id)).toBe(true);
          expect(MODES).toContain(quest.mode);
          expect(quest.goal).toBeTruthy();
          expect(quest.lesson.length).toBeGreaterThanOrEqual(2);
          expect(quest.lesson.length).toBeLessThanOrEqual(4);
          expect(quest.mini).toHaveLength(3);
          for (const m of quest.mini) {
            expect(['choice', 'fill', 'order']).toContain(m.type);
            expect(m.explain).toBeTruthy();
            if (m.type === 'order') {
              expect([...m.answerOrder].sort()).toEqual(m.lines.map((_, i) => i));
            } else {
              expect(m.options.length).toBeGreaterThanOrEqual(2);
              expect(m.answer).toBeGreaterThanOrEqual(0);
              expect(m.answer).toBeLessThan(m.options.length);
            }
            if (m.type === 'fill') expect(m.code).toContain('___');
          }
          expect(quest.task.hints).toHaveLength(2);
          if (quest.mode !== 'js') {
            expect(quest.realDiff, '本物との違いは必須（W5以降）').toBeTruthy();
            expect(quest.refs && quest.refs.length, '公式ドキュメントのURLは必須（W5以降）').toBeTruthy();
          }
        });
        it('説明のコード例が動く', async () => {
          for (const card of quest.lesson) {
            if (!card.code || card.runnable === false || card.expectTimeout) continue;
            const mode = lessonModeOf(card, quest);
            const r = card.run || {};
            const req = { mode, db: freshDb(), onChangeField: r.onChangeField };
            if (mode === 'ajax') {
              req.code = { include: card.includeCode, client: card.code };
              req.include = r.include;
            } else if (mode === 'include') {
              req.code = { include: card.includeCode, server: card.code };
              req.include = r.include;
            } else req.code = card.code;
            if (mode === 'client' || mode === 'ajax') {
              req.form = initialFormState(r.formValues || {});
              req.actions = r.actions || [{ type: 'load' }];
            }
            if (mode === 'br') req.br = r.br;
            const res = await execute(req);
            if (card.expectError) expect(res.error, card.text).toBeTruthy();
            else expect(res.error, `${card.text}\n${JSON.stringify(res.error)}`).toBeNull();
          }
        });
        for (const [pi, part] of partsOf(quest).entries()) {
          it(`コード課題${pi + 1}：模範解答は合格`, async () => {
            const judged = await judgePart(part, codeStateOf(part, 'answer'), run);
            const bad = judged.results.filter((r) => !r.passed).map((r) => `${r.label}: ${r.detail}`);
            expect(bad).toEqual([]);
            expect(judged.passed).toBe(true);
          });
          it(`コード課題${pi + 1}：ひな形のままでは不合格`, async () => {
            const judged = await judgePart(part, codeStateOf(part, 'starter'), run);
            expect(judged.passed).toBe(false);
          });
        }
      });
    }
  });
}

describe('全体', () => {
  it('クエストは36個で、IDが重ならない', () => {
    const ids = WORLDS.flatMap((w) => w.quests.map((q) => q.id));
    expect(ids).toHaveLength(36);
    expect(new Set(ids).size).toBe(36);
  });
  it('クエストだけで最大 1,190 XP（SPEC 4-1）', () => {
    const total = WORLDS.flatMap((w) => w.quests).reduce((n, q) => n + questXp(q.id, { noHint: true, viewedAnswer: false }), 0);
    expect(total).toBe(1190);
  });
});
