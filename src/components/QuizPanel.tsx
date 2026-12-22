import { useState } from 'react';
import type { Question, QuizExercise } from '../engine/types';
import type { Graded } from '../pages/Lesson';

export const QUIZ_PASS = 0.8;

export function QuestionCard({
  q,
  number,
  chosen,
  revealed,
  onChoose,
}: {
  q: Question;
  number?: number;
  chosen: number | undefined;
  revealed: boolean;
  onChoose: (i: number) => void;
}) {
  return (
    <fieldset className="question">
      <legend>
        {number !== undefined && <span className="qnum">{number}.</span>} {q.prompt}
      </legend>
      {q.choices.map((c, i) => {
        const state = revealed ? (i === q.answer ? 'right' : i === chosen ? 'wrong' : '') : '';
        return (
          <label key={i} className={`choice ${state}`}>
            <input type="radio" name={q.id} checked={chosen === i} disabled={revealed} onChange={() => onChoose(i)} />
            <span>{c}</span>
            {state === 'right' && <span className="mark">Correct answer</span>}
            {state === 'wrong' && <span className="mark">Your answer</span>}
          </label>
        );
      })}
      {revealed && <p className="explain">{q.explain}</p>}
    </fieldset>
  );
}

export function QuizPanel({ ex, onGraded }: { ex: QuizExercise; onGraded: (g: Graded) => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);
  const allAnswered = ex.questions.every((q) => answers[q.id] !== undefined);
  const right = ex.questions.filter((q) => answers[q.id] === q.answer).length;

  const check = () => {
    setRevealed(true);
    const score = right / ex.questions.length;
    onGraded({ score, passed: score >= QUIZ_PASS });
  };

  return (
    <div className="quiz">
      {ex.questions.map((q, i) => (
        <QuestionCard
          key={q.id}
          q={q}
          number={i + 1}
          chosen={answers[q.id]}
          revealed={revealed}
          onChoose={(c) => setAnswers({ ...answers, [q.id]: c })}
        />
      ))}
      <div className="actions">
        {revealed ? (
          <>
            <span className="tally">
              {right} of {ex.questions.length} correct
            </span>
            <button
              className="btn"
              onClick={() => {
                setAnswers({});
                setRevealed(false);
              }}
            >
              Try again
            </button>
          </>
        ) : (
          <button className="btn primary" disabled={!allAnswered} onClick={check}>
            Check answers
          </button>
        )}
      </div>
    </div>
  );
}
