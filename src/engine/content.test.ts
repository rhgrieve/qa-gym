import { describe, expect, it } from 'vitest';
import { SANDBOXES } from '../sandboxes/catalog';
import { LESSONS, TRACKS } from './content';
import { gradeDesign } from './graders/design';
import type { DesignExercise, Lesson } from './types';

const ofType = <T extends Lesson['exercise']['type']>(type: T) =>
  LESSONS.filter((l) => l.exercise.type === type).map((l) => [l.id, l] as const);

describe('content', () => {
  it('loads four tracks and seventeen lessons, each with a reading', () => {
    expect(TRACKS.map((t) => t.lessons.length)).toEqual([5, 4, 4, 4]);
    for (const l of LESSONS) expect(l.body.length, l.id).toBeGreaterThan(400);
  });

  it('has unique lesson and question ids', () => {
    const ids = LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    const qids = LESSONS.flatMap((l) => l.review.map((q) => q.id));
    expect(new Set(qids).size).toBe(qids.length);
  });

  it('gives every lesson review questions with a valid answer', () => {
    for (const l of LESSONS) {
      expect(l.review.length, l.id).toBeGreaterThanOrEqual(3);
      const all = [...l.review, ...(l.exercise.type === 'quiz' ? l.exercise.questions : [])];
      for (const q of all) expect(q.choices[q.answer], q.id).toBeDefined();
    }
  });
});

describe.each(ofType('design'))('design lesson %s', (_id, lesson) => {
  const ex = lesson.exercise as DesignExercise;

  it('reference solution scores 100% and is lean', () => {
    const g = gradeDesign(ex, ex.reference);
    expect(g.missed).toEqual([]);
    expect(g.rows.every((r) => r.wrong.length === 0 && !r.incomplete)).toBe(true);
    expect(g).toMatchObject({ score: 1, passed: true, redundant: 0, lean: true });
  });

  it('weak solution does not pass', () => {
    const g = gradeDesign(ex, ex.weak);
    expect(g.passed).toBe(false);
    expect(g.score).toBeLessThan(1);
  });

  it('every rule can be covered on its own', () => {
    for (const rule of ex.rules) expect(ex.reference.some(rule.match), rule.id).toBe(true);
  });
});

describe('bug hunt lessons', () => {
  it.each(ofType('bughunt'))('%s uses bugs that exist in its sandbox and can be passed', (_id, lesson) => {
    if (lesson.exercise.type !== 'bughunt') throw new Error('unreachable');
    const { sandbox, bugs, required } = lesson.exercise;
    for (const id of bugs) {
      expect(SANDBOXES[sandbox].bugs[id], id).toBeDefined();
      expect(SANDBOXES[sandbox].areas).toContain(SANDBOXES[sandbox].bugs[id].area);
    }
    expect(required).toBeLessThanOrEqual(bugs.length);
  });
});

describe('automation lessons', () => {
  it.each(ofType('automation'))('%s is well formed', (_id, lesson) => {
    if (lesson.exercise.type !== 'automation') throw new Error('unreachable');
    const ex = lesson.exercise;
    expect(ex.variants.some((v) => v.expect === 'pass')).toBe(true);
    expect(ex.variants.some((v) => v.expect === 'fail')).toBe(true);
    for (const v of ex.variants) for (const id of v.bugs) expect(SANDBOXES[ex.sandbox].bugs[id], id).toBeDefined();
    // The static checks must accept the solution. Whether it passes the variants needs a browser: see e2e/.
    for (const c of ex.checks ?? []) expect(c.test(ex.solution), c.label).toBe(true);
    if (ex.checks?.length) expect(ex.checks.some((c) => !c.test(ex.weak))).toBe(true);
  });
});
