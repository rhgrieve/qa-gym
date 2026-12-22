import type { Lesson, Skill } from './types';

export interface LessonProgress {
  best: number;
  attempts: number;
  completedAt?: string;
}

export interface ReviewCard {
  qid: string;
  lessonId: string;
  due: string;
  stage: number;
}

export interface Progress {
  version: 1;
  xp: number;
  unlockAll: boolean;
  lessons: Record<string, LessonProgress>;
  reviews: Record<string, ReviewCard>;
}

/** Days until a review question returns, by how many times in a row it was answered correctly. */
export const REVIEW_INTERVALS = [1, 3, 7, 14, 30];
export const COMPLETION_BONUS = 50;
export const REVIEW_XP = 10;

export const emptyProgress = (): Progress => ({ version: 1, xp: 0, unlockAll: false, lessons: {}, reviews: {} });

const addDays = (now: Date, days: number) => new Date(now.getTime() + days * 86_400_000).toISOString();

/** Record a graded attempt. XP is only awarded for improvement, so repeating a lesson cannot farm it. */
export function recordAttempt(p: Progress, lesson: Lesson, score: number, passed: boolean, now = new Date()): Progress {
  const prev = p.lessons[lesson.id] ?? { best: 0, attempts: 0 };
  const best = Math.max(prev.best, score);
  let xp = p.xp + Math.round(100 * (best - prev.best));
  const next: LessonProgress = { ...prev, best, attempts: prev.attempts + 1 };
  const reviews = { ...p.reviews };
  if (passed && !prev.completedAt) {
    next.completedAt = now.toISOString();
    xp += COMPLETION_BONUS;
    for (const q of lesson.review) {
      reviews[q.id] = { qid: q.id, lessonId: lesson.id, due: addDays(now, REVIEW_INTERVALS[0]), stage: 0 };
    }
  }
  return { ...p, xp, lessons: { ...p.lessons, [lesson.id]: next }, reviews };
}

export const isComplete = (p: Progress, id: string) => Boolean(p.lessons[id]?.completedAt);

/** A lesson opens when the one before it is complete. `ordered` is every lesson in path order. */
export function isUnlocked(p: Progress, ordered: Lesson[], id: string): boolean {
  if (p.unlockAll) return true;
  const i = ordered.findIndex((l) => l.id === id);
  if (i <= 0) return i === 0;
  return isComplete(p, ordered[i - 1].id);
}

export function nextLesson(p: Progress, ordered: Lesson[]): Lesson | undefined {
  return ordered.find((l) => !isComplete(p, l.id));
}

export function dueReviews(p: Progress, now = new Date()): ReviewCard[] {
  return Object.values(p.reviews)
    .filter((c) => c.due <= now.toISOString())
    .sort((a, b) => a.due.localeCompare(b.due));
}

export function answerReview(p: Progress, qid: string, correct: boolean, now = new Date()): Progress {
  const card = p.reviews[qid];
  if (!card) return p;
  const stage = correct ? Math.min(card.stage + 1, REVIEW_INTERVALS.length - 1) : 0;
  return {
    ...p,
    xp: p.xp + (correct ? REVIEW_XP : 0),
    reviews: { ...p.reviews, [qid]: { ...card, stage, due: addDays(now, REVIEW_INTERVALS[stage]) } },
  };
}

export interface SkillMastery {
  skill: Skill;
  /** 0..1: average best score across this skill's lessons; untouched lessons count as 0. */
  mastery: number;
  done: number;
  total: number;
}

export function skillMastery(p: Progress, ordered: Lesson[]): SkillMastery[] {
  const by = new Map<Skill, Lesson[]>();
  for (const l of ordered) by.set(l.skill, [...(by.get(l.skill) ?? []), l]);
  return [...by].map(([skill, ls]) => ({
    skill,
    mastery: ls.reduce((s, l) => s + (p.lessons[l.id]?.best ?? 0), 0) / ls.length,
    done: ls.filter((l) => isComplete(p, l.id)).length,
    total: ls.length,
  }));
}

export function parseProgress(raw: string | null): Progress {
  if (!raw) return emptyProgress();
  try {
    const v = JSON.parse(raw);
    if (v && v.version === 1 && typeof v.xp === 'number' && v.lessons && v.reviews) {
      return { ...emptyProgress(), ...v };
    }
  } catch {
    /* fall through */
  }
  return emptyProgress();
}
