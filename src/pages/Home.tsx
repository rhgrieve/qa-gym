import { Link } from 'react-router-dom';
import { LESSONS, TRACKS } from '../engine/content';
import { isComplete, isUnlocked, nextLesson } from '../engine/progress';
import type { Exercise } from '../engine/types';
import { useProgress } from '../store';

export const KIND: Record<Exercise['type'], string> = {
  design: 'Design test cases',
  bughunt: 'Bug hunt',
  automation: 'Write tests',
  quiz: 'Quiz',
};

export function Home() {
  const p = useProgress();
  const next = nextLesson(p, LESSONS);
  const done = LESSONS.filter((l) => isComplete(p, l.id)).length;
  const started = Object.keys(p.lessons).length > 0;

  return (
    <div className="page">
      <section className="hero">
        <h1>Learn testing by doing it.</h1>
        <p>
          Design test cases, hunt bugs in practice apps that are broken on purpose, then write automated tests that
          have to catch those bugs. Start from zero; finish able to build a test suite people trust.
        </p>
        <div className="hero-actions">
          {next ? (
            <Link className="btn primary" to={`/lesson/${next.id}`}>
              {started ? `Continue: ${next.title}` : 'Start the first lesson'}
            </Link>
          ) : (
            <Link className="btn primary" to="/review">
              Path complete. Keep it fresh with review
            </Link>
          )}
          <span className="hero-count">
            {done} of {LESSONS.length} lessons done
          </span>
        </div>
      </section>

      {TRACKS.map((track, ti) => (
        <section key={track.id} className="track" aria-labelledby={`t-${track.id}`}>
          <div className="track-head">
            <span className="track-num">Track {ti + 1}</span>
            <h2 id={`t-${track.id}`}>{track.title}</h2>
            <p>{track.blurb}</p>
          </div>
          <ol className="lesson-list">
            {track.lessons.map((l) => {
              const open = isUnlocked(p, LESSONS, l.id);
              const complete = isComplete(p, l.id);
              const best = p.lessons[l.id]?.best;
              const status = complete ? 'done' : open ? (l.id === next?.id ? 'next' : 'open') : 'locked';
              const inner = (
                <>
                  <span className={`dot ${status}`} aria-hidden="true">
                    {complete ? (
                      '✓'
                    ) : open ? null : (
                      // Drawn rather than an emoji, which is missing on systems without an emoji font.
                      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <rect x="3" y="7" width="10" height="7" rx="1.5" />
                        <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
                      </svg>
                    )}
                  </span>
                  <span className="lesson-main">
                    <span className="lesson-title">{l.title}</span>
                    <span className="lesson-sum">{l.summary}</span>
                  </span>
                  <span className="lesson-meta">
                    <span className="kind">{KIND[l.exercise.type]}</span>
                    <span>
                      {complete
                        ? `Best ${Math.round((best ?? 0) * 100)}%`
                        : open
                          ? `${l.minutes} min`
                          : 'Locked'}
                    </span>
                  </span>
                </>
              );
              return (
                <li key={l.id} className={`lesson-row ${status}`}>
                  {open ? (
                    <Link to={`/lesson/${l.id}`}>{inner}</Link>
                  ) : (
                    <div aria-disabled="true" title="Finish the lesson before this one to unlock it">
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
