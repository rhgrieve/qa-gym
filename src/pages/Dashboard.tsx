import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { LESSONS, TRACKS } from '../engine/content';
import { dueReviews, isComplete, skillMastery } from '../engine/progress';
import { exportProgress, importProgress, resetProgress, setProgress, useProgress } from '../store';

export function Dashboard() {
  const p = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState('');
  const done = LESSONS.filter((l) => isComplete(p, l.id)).length;
  const due = dueReviews(p).length;

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportProgress()], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'qa-gym-progress.json' });
    a.click();
    URL.revokeObjectURL(url);
  };
  const upload = async (f: File | undefined) => {
    if (!f) return;
    setMsg(importProgress(await f.text()) ? 'Progress imported.' : 'That file is not a QA Gym progress file.');
  };

  return (
    <div className="page">
      <h1>Your progress</h1>
      <div className="stats">
        <div className="stat">
          <span className="stat-num">{p.xp}</span>
          <span className="stat-label">XP</span>
        </div>
        <div className="stat">
          <span className="stat-num">
            {done}
            <small> / {LESSONS.length}</small>
          </span>
          <span className="stat-label">Lessons complete</span>
        </div>
        <div className="stat">
          <span className="stat-num">{due}</span>
          <span className="stat-label">
            Reviews due {due > 0 && <Link to="/review">Start</Link>}
          </span>
        </div>
      </div>

      <section aria-labelledby="skills-h">
        <h2 id="skills-h">Skills</h2>
        <p className="muted">Mastery is your average best score across each skill's lessons.</p>
        <ul className="skills">
          {skillMastery(p, LESSONS).map((s) => (
            <li key={s.skill}>
              <span className="skill-name">{s.skill}</span>
              <span
                className="meter"
                role="meter"
                aria-label={`${s.skill} mastery`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(s.mastery * 100)}
              >
                <span style={{ width: `${s.mastery * 100}%` }} />
              </span>
              <span className="skill-val">
                {Math.round(s.mastery * 100)}% · {s.done}/{s.total}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="tracks-h">
        <h2 id="tracks-h">Lessons</h2>
        <div className="table-wrap">
          <table className="plain">
            <thead>
              <tr>
                <th scope="col">Lesson</th>
                <th scope="col">Track</th>
                <th scope="col" className="num">
                  Best
                </th>
                <th scope="col" className="num">
                  Attempts
                </th>
              </tr>
            </thead>
            <tbody>
              {TRACKS.flatMap((t) =>
                t.lessons.map((l) => {
                  const lp = p.lessons[l.id];
                  return (
                    <tr key={l.id}>
                      <td>
                        {isComplete(p, l.id) ? '✓ ' : ''}
                        {l.title}
                      </td>
                      <td>{t.title}</td>
                      <td className="num">{lp ? `${Math.round(lp.best * 100)}%` : '–'}</td>
                      <td className="num">{lp?.attempts ?? 0}</td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="settings-h">
        <h2 id="settings-h">Settings</h2>
        <label className="toggle">
          <input
            type="checkbox"
            checked={p.unlockAll}
            onChange={(e) => setProgress((cur) => ({ ...cur, unlockAll: e.target.checked }))}
          />
          Unlock every lesson, for people who already know the early material
        </label>
        <div className="actions">
          <button className="btn" onClick={download}>
            Export progress
          </button>
          <button className="btn" onClick={() => file.current?.click()}>
            Import progress
          </button>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => upload(e.target.files?.[0])} />
          <button
            className="btn danger"
            onClick={() => {
              if (confirm('Delete all progress and saved work in this browser? This cannot be undone.')) {
                resetProgress();
                setMsg('Progress reset.');
              }
            }}
          >
            Reset progress
          </button>
        </div>
        {msg && <p role="status">{msg}</p>}
      </section>
    </div>
  );
}
