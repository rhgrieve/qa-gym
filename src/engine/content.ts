import type { Lesson, LessonDef, Track } from './types';

/**
 * Lessons live in src/content/<track>/<lesson>/ as lesson.md (the reading) and exercise.ts
 * (metadata, the exercise and its review questions). Folder names set the order.
 */
const defs = import.meta.glob<LessonDef>('../content/*/*/exercise.ts', { eager: true, import: 'default' });
const bodies = import.meta.glob<string>('../content/*/*/lesson.md', { eager: true, query: '?raw', import: 'default' });

const TRACK_INFO: Record<string, { title: string; blurb: string }> = {
  '1-test-design': {
    title: 'Test design',
    blurb: 'Choose a small set of test cases that finds the most problems.',
  },
  '2-manual-testing': {
    title: 'Manual testing',
    blurb: 'Explore real software, find what is broken, and report it so it gets fixed.',
  },
  '3-first-automation': {
    title: 'First automation',
    blurb: 'Write tests that drive a browser, find elements the way users do, and wait properly.',
  },
  '4-automation-practice': {
    title: 'Automation practice',
    blurb: 'Keep a growing suite readable, independent, fast and trusted.',
  },
};

function build(): Track[] {
  const tracks = new Map<string, Track>();
  for (const path of Object.keys(defs).sort()) {
    const [, trackId] = path.match(/content\/([^/]+)\/[^/]+\/exercise\.ts$/)!;
    const info = TRACK_INFO[trackId] ?? { title: trackId, blurb: '' };
    if (!tracks.has(trackId)) tracks.set(trackId, { id: trackId, ...info, lessons: [] });
    const body = bodies[path.replace('exercise.ts', 'lesson.md')] ?? '';
    tracks.get(trackId)!.lessons.push({ ...defs[path], track: trackId, body });
  }
  return [...tracks.values()];
}

export const TRACKS: Track[] = build();
export const LESSONS: Lesson[] = TRACKS.flatMap((t) => t.lessons);
export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
export const questionById = (qid: string) => LESSONS.flatMap((l) => l.review).find((q) => q.id === qid);
