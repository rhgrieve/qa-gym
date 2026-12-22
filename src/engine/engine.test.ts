import { describe, expect, it } from 'vitest';
import { SANDBOXES } from '../sandboxes/catalog';
import { fromFirstTest, noComments } from './codeChecks';
import { gradeAutomation } from './graders/automation';
import { gradeBugHunt } from './graders/bughunt';
import { gradeDesign } from './graders/design';
import {
  answerReview,
  COMPLETION_BONUS,
  dueReviews,
  emptyProgress,
  isUnlocked,
  nextLesson,
  parseProgress,
  recordAttempt,
  REVIEW_XP,
  skillMastery,
} from './progress';
import type { AutomationExercise, BugHuntExercise, BugReport, DesignExercise, Lesson, RunResult, Variant } from './types';

const lesson = (id: string, skill: Lesson['skill'] = 'Test design'): Lesson => ({
  id,
  title: id,
  summary: '',
  skill,
  minutes: 1,
  track: 't',
  body: '',
  exercise: { type: 'quiz', brief: '', questions: [] },
  review: [{ id: `${id}-q1`, prompt: '', choices: ['a', 'b'], answer: 0, explain: '' }],
});
const A = lesson('a');
const B = lesson('b');
const C = lesson('c', 'Bug reporting');
const day = (n: number) => new Date(Date.UTC(2026, 0, n));

describe('progress', () => {
  it('awards XP for improvement only, plus a bonus on first completion', () => {
    let p = recordAttempt(emptyProgress(), A, 0.5, false, day(1));
    expect(p.xp).toBe(50);
    p = recordAttempt(p, A, 0.4, false, day(1));
    expect(p.xp).toBe(50);
    p = recordAttempt(p, A, 1, true, day(1));
    expect(p.xp).toBe(100 + COMPLETION_BONUS);
    p = recordAttempt(p, A, 1, true, day(2));
    expect(p.xp).toBe(100 + COMPLETION_BONUS);
    expect(p.lessons.a).toMatchObject({ best: 1, attempts: 4 });
  });

  it('unlocks lessons in order, or all at once', () => {
    const order = [A, B, C];
    let p = emptyProgress();
    expect(order.map((l) => isUnlocked(p, order, l.id))).toEqual([true, false, false]);
    expect(nextLesson(p, order)).toBe(A);
    p = recordAttempt(p, A, 1, true);
    expect(order.map((l) => isUnlocked(p, order, l.id))).toEqual([true, true, false]);
    expect(nextLesson(p, order)).toBe(B);
    expect(isUnlocked({ ...p, unlockAll: true }, order, 'c')).toBe(true);
    expect(isUnlocked(p, order, 'nope')).toBe(false);
  });

  it('does not unlock the next lesson on a failed attempt', () => {
    const p = recordAttempt(emptyProgress(), A, 0.9, false);
    expect(isUnlocked(p, [A, B], 'b')).toBe(false);
  });

  it('schedules review questions and spaces them out', () => {
    let p = recordAttempt(emptyProgress(), A, 1, true, day(1));
    expect(dueReviews(p, day(1))).toHaveLength(0);
    expect(dueReviews(p, day(2)).map((c) => c.qid)).toEqual(['a-q1']);

    p = answerReview(p, 'a-q1', true, day(2)); // stage 1: back in 3 days
    expect(p.xp).toBe(100 + COMPLETION_BONUS + REVIEW_XP);
    expect(dueReviews(p, day(4))).toHaveLength(0);
    expect(dueReviews(p, day(5))).toHaveLength(1);

    p = answerReview(p, 'a-q1', false, day(5)); // wrong: back tomorrow, no XP
    expect(p.reviews['a-q1'].stage).toBe(0);
    expect(p.xp).toBe(100 + COMPLETION_BONUS + REVIEW_XP);
    expect(dueReviews(p, day(6))).toHaveLength(1);
  });

  it('caps the review interval at the last stage', () => {
    let p = recordAttempt(emptyProgress(), A, 1, true, day(1));
    for (let i = 0; i < 10; i++) p = answerReview(p, 'a-q1', true, day(1));
    expect(p.reviews['a-q1'].stage).toBe(4);
  });

  it('reports mastery per skill', () => {
    let p = recordAttempt(emptyProgress(), A, 1, true);
    p = recordAttempt(p, B, 0.5, false);
    expect(skillMastery(p, [A, B, C])).toEqual([
      { skill: 'Test design', mastery: 0.75, done: 1, total: 2 },
      { skill: 'Bug reporting', mastery: 0, done: 0, total: 1 },
    ]);
  });

  it('falls back to empty progress on unreadable data', () => {
    expect(parseProgress(null)).toEqual(emptyProgress());
    expect(parseProgress('{oops')).toEqual(emptyProgress());
    expect(parseProgress('{"version":2}')).toEqual(emptyProgress());
    const p = recordAttempt(emptyProgress(), A, 1, true);
    expect(parseProgress(JSON.stringify(p))).toEqual(p);
  });
});

describe('design grader', () => {
  const ex: DesignExercise = {
    type: 'design',
    brief: '',
    inputs: [{ key: 'n', label: 'N', type: 'text' }],
    expected: [{ key: 'out', label: 'Out', type: 'select', options: ['ok', 'no'] }],
    oracle: (r) => (r.n === '?' ? null : { out: Number(r.n) >= 10 ? 'ok' : 'no' }),
    rules: [
      { id: 'lo', label: '', hint: '', match: (r) => Number(r.n) < 10 },
      { id: 'hi', label: '', hint: '', match: (r) => Number(r.n) >= 10 },
    ],
    leanSize: 2,
    reference: [],
    weak: [],
  };

  it('credits a rule once and counts repeats as redundant', () => {
    const g = gradeDesign(ex, [
      { n: '1', out: 'no' },
      { n: '2', out: 'no' },
      { n: '20', out: 'ok' },
    ]);
    expect(g).toMatchObject({ score: 1, passed: true, redundant: 1, lean: false });
    expect(g.rows.map((r) => r.covers)).toEqual([['lo'], [], ['hi']]);
  });

  it('gives no coverage for a case with the wrong expected result, and fails the set', () => {
    const g = gradeDesign(ex, [
      { n: '1', out: 'no' },
      { n: '20', out: 'ok' },
      { n: '30', out: 'no' },
    ]);
    expect(g.rows[2].wrong).toEqual(['out']);
    expect(g).toMatchObject({ score: 1, passed: false });
  });

  it('ignores incomplete and nonsensical rows', () => {
    const g = gradeDesign(ex, [
      { n: '1', out: '' },
      { n: '?', out: 'ok' },
      { n: '1', out: 'no' },
      { n: '10', out: 'OK ' },
    ]);
    expect(g.rows.map((r) => r.incomplete)).toEqual([true, true, false, false]);
    expect(g).toMatchObject({ passed: true, lean: true });
  });
});

describe('bug hunt grader', () => {
  const ex: BugHuntExercise = { type: 'bughunt', sandbox: 'cart', brief: '', bugs: ['qty-zero', 'qty-max', 'coupon-stack'], required: 2 };
  const cat = SANDBOXES.cart.bugs;
  const report = (over: Partial<BugReport>): BugReport => ({
    title: 'Quantity goes below one',
    area: 'Quantity',
    steps: '1. Open the cart\n2. Press minus on Notebook',
    expected: 'Minus is disabled at 1',
    actual: 'Quantity shows 0',
    severity: 'Major',
    ...over,
  });

  it('credits a report only when the bug was triggered and the area matches', () => {
    expect(gradeBugHunt(ex, cat, [report({})], new Set()).found).toEqual([]);
    expect(gradeBugHunt(ex, cat, [report({ area: 'Shipping' })], new Set(['qty-zero'])).found).toEqual([]);
    expect(gradeBugHunt(ex, cat, [report({})], new Set(['qty-zero'])).found).toEqual(['qty-zero']);
  });

  it('credits each bug once, and two bugs in one area need two reports', () => {
    const both = new Set(['qty-zero', 'qty-max']);
    expect(gradeBugHunt(ex, cat, [report({})], both).found).toHaveLength(1);
    const g = gradeBugHunt(ex, cat, [report({}), report({}), report({})], both);
    expect(g.found).toEqual(['qty-zero', 'qty-max']);
    expect(g.unconfirmed).toBe(1);
    expect(g.passed).toBe(true);
  });

  it('ignores bugs that are not part of this hunt', () => {
    const g = gradeBugHunt(ex, cat, [report({ area: 'Order total' })], new Set(['rounding']));
    expect(g.found).toEqual([]);
  });

  it('scores severity and report quality, and blocks a pass on too many unconfirmed reports', () => {
    const trig = new Set(['qty-zero', 'coupon-stack']);
    const good = [report({}), report({ area: 'Coupon', severity: 'Critical' })];
    expect(gradeBugHunt(ex, cat, good, trig)).toMatchObject({ score: 1, passed: true });

    const sloppy = [report({ severity: 'Trivial', steps: 'press minus', title: 'bad' }), report({ area: 'Coupon', severity: 'Major' })];
    const g = gradeBugHunt(ex, cat, sloppy, trig);
    expect(g.passed).toBe(true);
    expect(g.reports[0]).toMatchObject({ severity: 0 });
    expect(g.reports[0].issues).toHaveLength(2);
    expect(g.reports[1].severity).toBe(0.5);
    expect(g.score).toBeCloseTo(0.7 + 0.15 * 0.25 + 0.15 * 0.5);

    const noise = [...good, ...[1, 2, 3].map(() => report({ area: 'Shipping' }))];
    expect(gradeBugHunt(ex, cat, noise, trig)).toMatchObject({ passed: false, unconfirmed: 3 });
  });
});

describe('automation grader', () => {
  const v = (label: string, expect: Variant['expect']): Variant => ({ label, bugs: [], expect, hint: '' });
  const ex: AutomationExercise = {
    type: 'automation',
    sandbox: 'signup',
    brief: '',
    starter: '',
    solution: '',
    weak: '',
    checks: [{ label: 'no sleep', hint: '', test: (c) => !c.includes('sleep') }],
    variants: [v('clean', 'pass'), v('bug1', 'fail'), v('bug2', 'fail')],
  };
  const pass: RunResult = { tests: [{ name: 't', ok: true, ms: 1 }] };
  const fail: RunResult = { tests: [{ name: 't', ok: false, ms: 1, error: 'x' }] };

  it('passes when the suite is green on the clean app and red on every bug', async () => {
    const g = await gradeAutomation(ex, 'code', async (x) => (x.expect === 'pass' ? pass : fail));
    expect(g).toMatchObject({ score: 1, passed: true });
  });

  it('counts a bug the suite sails past as missed', async () => {
    const g = await gradeAutomation(ex, 'code', async (x) => (x.label === 'bug1' ? fail : pass));
    expect(g.variants.map((r) => r.ok)).toEqual([true, true, false]);
    expect(g).toMatchObject({ score: 0.75, passed: false });
  });

  it('does not run bugged variants until the suite is green on the clean app', async () => {
    const ran: string[] = [];
    const g = await gradeAutomation(ex, 'sleep', async (x) => (ran.push(x.label), fail));
    expect(ran).toEqual(['clean']);
    expect(g.variants.map((r) => r.ok)).toEqual([false, undefined, undefined]);
    expect(g).toMatchObject({ score: 0, passed: false });
  });

  it('treats a load error or an empty suite as not caught', async () => {
    const g = await gradeAutomation(ex, 'code', async (x) => (x.expect === 'pass' ? pass : x.label === 'bug1' ? { tests: [], error: 'hung' } : { tests: [] }));
    expect(g.variants.map((r) => r.ok)).toEqual([true, false, false]);
  });
});

describe('code checks', () => {
  it('strips comments but keeps URLs in strings', () => {
    expect(noComments('a(); // page.waitForTimeout(1)\n/* x */b("http://x");')).toBe('a(); \nb("http://x");');
  });
  it('finds the code from the first test onwards', () => {
    expect(fromFirstTest('class P { x() { page.getByRole("a") } }\ntest("t", () => {})')).toBe('test("t", () => {})');
    expect(fromFirstTest('// test("commented")\nconst x = 1;')).toBe('');
  });
});
