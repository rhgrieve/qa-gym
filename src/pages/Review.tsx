import { useState } from 'react';
import { Link } from 'react-router-dom';
import { QuestionCard } from '../components/QuizPanel';
import { lessonById, questionById } from '../engine/content';
import { answerReview, dueReviews } from '../engine/progress';
import { setProgress, useProgress } from '../store';

export function Review() {
  const p = useProgress();
  // Fix the session's questions when the page opens, so answering one does not reshuffle the rest.
  const [session] = useState(() => dueReviews(p).filter((c) => questionById(c.qid)));
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number | undefined>();
  const [right, setRight] = useState(0);

  const scheduled = Object.values(p.reviews);
  const upcoming = scheduled.map((c) => c.due).sort()[0];

  if (session.length === 0) {
    return (
      <div className="page narrow">
        <h1>Review</h1>
        <p>
          Nothing is due right now.{' '}
          {scheduled.length === 0
            ? 'Finish a lesson and a few of its questions will come back here over the following days and weeks.'
            : `Your next question is due ${new Date(upcoming).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}.`}
        </p>
        <p className="muted">
          Each correct answer pushes a question further out: 1 day, then 3, 7, 14 and 30. A wrong answer brings it back
          tomorrow.
        </p>
        <Link className="btn primary" to="/">
          Back to the path
        </Link>
      </div>
    );
  }

  if (at >= session.length) {
    return (
      <div className="page narrow">
        <h1>Review done</h1>
        <p>
          {right} of {session.length} correct. The ones you missed will be back tomorrow.
        </p>
        <Link className="btn primary" to="/">
          Back to the path
        </Link>
      </div>
    );
  }

  const card = session[at];
  const q = questionById(card.qid)!;
  const revealed = chosen !== undefined;
  const choose = (i: number) => {
    setChosen(i);
    const correct = i === q.answer;
    if (correct) setRight(right + 1);
    setProgress((cur) => answerReview(cur, q.id, correct));
  };

  return (
    <div className="page narrow">
      <h1>Review</h1>
      <p className="muted">
        Question {at + 1} of {session.length} · from “{lessonById(card.lessonId)?.title}”
      </p>
      <QuestionCard q={q} chosen={chosen} revealed={revealed} onChoose={choose} />
      {revealed && (
        <button
          className="btn primary"
          onClick={() => {
            setAt(at + 1);
            setChosen(undefined);
          }}
        >
          {at + 1 < session.length ? 'Next question' : 'Finish'}
        </button>
      )}
    </div>
  );
}
