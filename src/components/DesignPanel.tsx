import { useState } from 'react';
import { gradeDesign, type DesignGrade } from '../engine/graders/design';
import type { DesignExercise, Field, Row } from '../engine/types';
import type { Graded } from '../pages/Lesson';
import { useDraft } from '../store';

const blank = (ex: DesignExercise): Row => Object.fromEntries([...ex.inputs, ...ex.expected].map((f) => [f.key, '']));

function Cell({ field, value, label, onChange }: { field: Field; value: string; label: string; onChange: (v: string) => void }) {
  return field.type === 'select' ? (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">Choose…</option>
      {field.options!.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  ) : (
    <input aria-label={label} value={value} placeholder={field.placeholder} autoComplete="off" onChange={(e) => onChange(e.target.value)} />
  );
}

export function DesignPanel({ lessonId, ex, onGraded }: { lessonId: string; ex: DesignExercise; onGraded: (g: Graded) => void }) {
  const [rows, setRows] = useDraft<Row[]>(lessonId, [blank(ex), blank(ex), blank(ex)]);
  const [grade, setGrade] = useState<DesignGrade | null>(null);

  const edit = (next: Row[]) => {
    setRows(next);
    setGrade(null);
  };
  const check = () => {
    const g = gradeDesign(ex, rows);
    setGrade(g);
    onGraded(g);
  };

  return (
    <div className="design">
      <div className="table-wrap">
        <table className="cases">
          <thead>
            <tr>
              <th scope="col">#</th>
              {ex.inputs.map((f) => (
                <th scope="col" key={f.key}>
                  {f.label}
                </th>
              ))}
              {ex.expected.map((f) => (
                <th scope="col" key={f.key} className="exp">
                  Expected: {f.label}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">Result and actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const r = grade?.rows[i];
              const status = !r ? '' : r.incomplete ? 'skip' : r.wrong.length ? 'bad' : r.covers.length ? 'good' : 'dup';
              return (
                <tr key={i} className={status}>
                  <td>{i + 1}</td>
                  {[...ex.inputs, ...ex.expected].map((f) => (
                    <td key={f.key} className={r?.wrong.includes(f.key) ? 'wrong' : ''}>
                      <Cell
                        field={f}
                        value={row[f.key] ?? ''}
                        label={`Case ${i + 1}: ${f.label}`}
                        onChange={(v) => edit(rows.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))}
                      />
                    </td>
                  ))}
                  <td className="row-end">
                    {status === 'good' && <span className="pill good">New coverage</span>}
                    {status === 'dup' && <span className="pill dup">Nothing new</span>}
                    {status === 'bad' && <span className="pill bad">Wrong expected result</span>}
                    {status === 'skip' && <span className="pill dup">Incomplete</span>}
                    <button className="icon" aria-label={`Remove case ${i + 1}`} onClick={() => edit(rows.filter((_, j) => j !== i))}>
                      ×
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="actions">
        <button className="btn" onClick={() => edit([...rows, blank(ex)])}>
          Add a case
        </button>
        <button className="btn primary" onClick={check}>
          Check my cases
        </button>
      </div>

      {grade && (
        <div className="feedback" aria-live="polite">
          <h3>
            Coverage: {grade.covered.length} of {ex.rules.length}
          </h3>
          <ul className="checks">
            {ex.rules.map((rule) => {
              const ok = grade.covered.includes(rule.id);
              return (
                <li key={rule.id} className={ok ? 'ok' : 'miss'}>
                  <span className="glyph" aria-hidden="true">
                    {ok ? '✓' : '○'}
                  </span>
                  <span>
                    <span className="sr-only">{ok ? 'Covered: ' : 'Missing: '}</span>
                    {ok ? rule.label : rule.hint}
                  </span>
                </li>
              );
            })}
          </ul>
          {grade.rows.some((r) => r.wrong.length > 0) && (
            <p className="note bad">
              At least one case has the wrong expected result. A test with a wrong expectation is worse than no test:
              it fails on correct software, or passes on broken software. Re-read the rules and fix it.
            </p>
          )}
          {grade.redundant > 0 && (
            <p className="note">
              {grade.redundant} {grade.redundant === 1 ? 'case adds' : 'cases add'} nothing new. Each one costs time to
              run and maintain without finding anything the others would not.
            </p>
          )}
          {grade.lean && <p className="note good">Full coverage with a lean set of cases. That is the goal.</p>}
        </div>
      )}
    </div>
  );
}
