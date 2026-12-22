import { useEffect, useState, type FormEvent } from 'react';
import { gradeBugHunt, MAX_UNCONFIRMED, reportIssues, type BugHuntGrade } from '../engine/graders/bughunt';
import { SEVERITIES, type BugHuntExercise, type BugReport, type Severity } from '../engine/types';
import type { Graded } from '../pages/Lesson';
import { SANDBOXES } from '../sandboxes/catalog';
import { useDraft } from '../store';
import { Markdown } from './Markdown';
import { useSandbox } from './useSandbox';

const EMPTY: BugReport = { title: '', area: '', steps: '', expected: '', actual: '', severity: '' };

interface Draft {
  reports: BugReport[];
  /** Seeded bugs the learner has set off. Never shown; used to confirm reports. */
  triggered: string[];
}

export function BugHuntPanel({ lessonId, ex, onGraded }: { lessonId: string; ex: BugHuntExercise; onGraded: (g: Graded) => void }) {
  const info = SANDBOXES[ex.sandbox];
  const [draft, setDraft] = useDraft<Draft>(lessonId, { reports: [], triggered: [] });
  const [form, setForm] = useState<BugReport>(EMPTY);
  const [grade, setGrade] = useState<BugHuntGrade | null>(null);

  const { ref, host } = useSandbox(info.title, (id) =>
    setDraft((d) => (d.triggered.includes(id) ? d : { ...d, triggered: [...d.triggered, id] })),
  );

  const reset = () => void host.current?.mount({ app: ex.sandbox, bugs: ex.bugs, opts: {} });
  useEffect(reset, [ex, host]);

  const file = (e: FormEvent) => {
    e.preventDefault();
    setDraft((d) => ({ ...d, reports: [...d.reports, form] }));
    setForm(EMPTY);
    setGrade(null);
  };
  const submit = () => {
    const g = gradeBugHunt(ex, info.bugs, draft.reports, new Set(draft.triggered));
    setGrade(g);
    onGraded(g);
  };
  const set = (k: keyof BugReport) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const canFile = form.title.trim() && form.area;

  return (
    <div className="split">
      <div className="pane">
        <div className="pane-head">
          <h3>{info.title}</h3>
          <button className="btn small" onClick={reset}>
            Reset app
          </button>
        </div>
        <div className="frame-holder" ref={ref} />
        <details className="spec" open>
          <summary>Requirements</summary>
          <Markdown text={info.spec} />
        </details>
      </div>

      <div className="pane">
        <h3>File a bug report</h3>
        <form className="report-form" onSubmit={file}>
          <label>
            Title
            <input value={form.title} onChange={set('title')} placeholder="What is wrong, in one line" />
          </label>
          <div className="two">
            <label>
              Area
              <select value={form.area} onChange={set('area')}>
                <option value="">Choose…</option>
                {info.areas.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
            <label>
              Severity
              <select value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value as Severity })}>
                <option value="">Choose…</option>
                {SEVERITIES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Steps to reproduce
            <textarea rows={4} value={form.steps} onChange={set('steps')} placeholder={'1. …\n2. …'} />
          </label>
          <label>
            Expected result
            <input value={form.expected} onChange={set('expected')} />
          </label>
          <label>
            Actual result
            <input value={form.actual} onChange={set('actual')} />
          </label>
          <button className="btn" disabled={!canFile}>
            Add report
          </button>
        </form>

        <h3>
          Your reports <span className="count">{draft.reports.length}</span>
        </h3>
        {draft.reports.length === 0 && <p className="muted">Nothing filed yet. Explore the app against its requirements.</p>}
        <ol className="reports">
          {draft.reports.map((r, i) => {
            const res = grade?.reports[i];
            return (
              <li key={i} className={res ? (res.bugId ? 'ok' : 'miss') : ''}>
                <div className="report-top">
                  <strong>{r.title}</strong>
                  <button
                    className="icon"
                    aria-label={`Delete report ${i + 1}`}
                    onClick={() => {
                      setDraft((d) => ({ ...d, reports: d.reports.filter((_, j) => j !== i) }));
                      setGrade(null);
                    }}
                  >
                    ×
                  </button>
                </div>
                <span className="muted">
                  {r.area} · {r.severity || 'no severity'}
                </span>
                {res && (
                  <div className="report-result">
                    {res.bugId ? (
                      <>
                        <p className="good">Confirmed: {info.bugs[res.bugId].summary}</p>
                        <p>
                          Severity:{' '}
                          {res.severity === 1
                            ? 'matches our assessment.'
                            : `we rated this ${info.bugs[res.bugId].severity}. Severity is about impact on the user and the business.`}
                        </p>
                      </>
                    ) : (
                      <p className="bad">
                        Could not confirm. Either this is not a defect against the requirements, the area does not
                        match, or the app never got into the broken state while you used it.
                      </p>
                    )}
                    {reportIssues(r).map((issue) => (
                      <p key={issue} className="issue">
                        Report quality: {issue}
                      </p>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
        <div className="actions">
          <button className="btn primary" disabled={draft.reports.length === 0} onClick={submit}>
            Submit reports
          </button>
        </div>

        {grade && (
          <div className="feedback" aria-live="polite">
            <h3>
              {grade.found.length} of {ex.bugs.length} seeded bugs found (need {ex.required})
            </h3>
            {grade.unconfirmed > MAX_UNCONFIRMED && (
              <p className="note bad">
                {grade.unconfirmed} reports could not be confirmed. Reports that are not real defects cost a team
                time and trust, so more than {MAX_UNCONFIRMED} blocks a pass. Delete the ones you cannot reproduce.
              </p>
            )}
            {grade.passed ? (
              <>
                <p className="note good">Here is everything that was planted in this build:</p>
                <ul className="checks">
                  {ex.bugs.map((id) => {
                    const ok = grade.found.includes(id);
                    return (
                      <li key={id} className={ok ? 'ok' : 'miss'}>
                        <span className="glyph" aria-hidden="true">
                          {ok ? '✓' : '○'}
                        </span>
                        <span>
                          <strong>{ok ? 'Found' : 'Missed'}:</strong> {info.bugs[id].summary}{' '}
                          <span className="muted">
                            ({info.bugs[id].severity}) {info.bugs[id].repro}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </>
            ) : (
              <p className="note">Keep exploring. Check each requirement at its edges, not only in the middle.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
