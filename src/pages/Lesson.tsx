import { lazy, Suspense, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BugHuntPanel } from '../components/BugHuntPanel';
import { DesignPanel } from '../components/DesignPanel';
import { Markdown } from '../components/Markdown';
import { QuizPanel } from '../components/QuizPanel';
import { LESSONS, lessonById, TRACKS } from '../engine/content';
import { isComplete, isUnlocked, recordAttempt } from '../engine/progress';
import { setProgress, useProgress } from '../store';
import { KIND } from './Home';

// The code editor is the heaviest part of the site; load it only for lessons that use it.
const AutomationPanel = lazy(() => import('../components/AutomationPanel').then((m) => ({ default: m.AutomationPanel })));

export interface Graded {
  score: number;
  passed: boolean;
}

export function LessonPage() {
  const { id = '' } = useParams();
  // Keyed so that moving to another lesson starts with fresh state.
  return <LessonView key={id} id={id} />;
}

function LessonView({ id }: { id: string }) {
  const lesson = lessonById(id);
  const p = useProgress();
  const [last, setLast] = useState<Graded | null>(null);

  if (!lesson) {
    return (
      <div className="page narrow">
        <h1>Lesson not found</h1>
        <Link to="/">Back to the path</Link>
      </div>
    );
  }
  const idx = LESSONS.indexOf(lesson);
  const prev = LESSONS[idx - 1];
  const next = LESSONS[idx + 1];
  const track = TRACKS.find((t) => t.id === lesson.track)!;

  if (!isUnlocked(p, LESSONS, lesson.id)) {
    return (
      <div className="page narrow">
        <h1>{lesson.title}</h1>
        <p>
          This lesson opens when you finish <Link to={`/lesson/${prev.id}`}>{prev.title}</Link>.
        </p>
        <p className="muted">Already know the earlier material? You can unlock everything on the Progress page.</p>
      </div>
    );
  }

  const onGraded = (g: Graded) => {
    setLast(g);
    setProgress((cur) => recordAttempt(cur, lesson, g.score, g.passed));
  };
  const complete = isComplete(p, lesson.id);
  const ex = lesson.exercise;

  return (
    <div className="page lesson">
      <p className="crumbs">
        <Link to="/">Path</Link> / {track.title}
      </p>
      <h1>{lesson.title}</h1>
      <p className="lesson-tags">
        <span className="kind">{KIND[ex.type]}</span>
        <span>{lesson.skill}</span>
        <span>about {lesson.minutes} min</span>
        {complete && <span className="tag-done">Completed</span>}
      </p>

      <article className="reading">
        <Markdown text={lesson.body} />
      </article>

      <section className="practice" aria-labelledby="practice-h">
        <h2 id="practice-h">Practice</h2>
        <Markdown text={ex.brief} />
        {ex.type === 'design' && <DesignPanel lessonId={lesson.id} ex={ex} onGraded={onGraded} />}
        {ex.type === 'bughunt' && <BugHuntPanel lessonId={lesson.id} ex={ex} onGraded={onGraded} />}
        {ex.type === 'automation' && (
          <Suspense fallback={<p className="muted">Loading the editor…</p>}>
            <AutomationPanel lessonId={lesson.id} ex={ex} onGraded={onGraded} />
          </Suspense>
        )}
        {ex.type === 'quiz' && <QuizPanel ex={ex} onGraded={onGraded} />}
      </section>

      {(last || complete) && (
        <section className={`outcome ${last && !last.passed ? 'retry' : 'ok'}`} role="status">
          {last && !last.passed ? (
            <p>
              <strong>{Math.round(last.score * 100)}%.</strong> Not there yet. Use the feedback above and check again;
              only your best score counts.
            </p>
          ) : (
            <>
              <p>
                <strong>Lesson complete{last ? ` with ${Math.round(last.score * 100)}%` : ''}.</strong>{' '}
                {lesson.review.length > 0 && 'A few questions from it will come back in Review so it sticks.'}
              </p>
              {next ? (
                <Link className="btn primary" to={`/lesson/${next.id}`}>
                  Next: {next.title}
                </Link>
              ) : (
                <Link className="btn primary" to="/progress">
                  You finished the path. See your progress
                </Link>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
