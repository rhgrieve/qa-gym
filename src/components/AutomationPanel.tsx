import { useEffect, useState } from 'react';
import { gradeAutomation, type AutomationGrade } from '../engine/graders/automation';
import type { AutomationExercise, RunResult, TestResult, Variant } from '../engine/types';
import type { Graded } from '../pages/Lesson';
import { SANDBOXES } from '../sandboxes/catalog';
import { useDraft } from '../store';
import { CodeEditor } from './CodeEditor';
import { Markdown } from './Markdown';
import { useSandbox } from './useSandbox';

const API_NOTES = `
Each test gets \`{ page, app }\`. Everything that touches the page is async, so \`await\` it.

**Find elements**
- \`page.getByRole('button', { name: 'Add' })\`
- \`page.getByLabel('Email')\`
- \`page.getByText('Saving…')\`
- \`page.getByTestId('state')\`
- \`page.locator('css selector')\` (last resort)
- Narrow down: \`.filter({ hasText: 'Milk' })\`, \`.first()\`, \`.nth(1)\`, or chain \`.getByRole(...)\` inside another locator

**Act**
- \`.click()\`, \`.fill('text')\`, \`.check()\`, \`.uncheck()\`, \`.selectOption('Done')\`, \`.press('Enter')\`

**Assert** (these retry for up to 2 seconds)
- \`await expect(locator).toHaveText('exact text')\`, \`.toContainText('part')\`
- \`.toBeVisible()\`, \`.toBeHidden()\`, \`.toHaveCount(2)\`, \`.toHaveValue('x')\`
- \`.toBeEnabled()\`, \`.toBeDisabled()\`, \`.toBeChecked()\`, and \`.not\` before any of them
- Plain values: \`expect(n).toBe(3)\`, \`.toEqual\`, \`.toContain\`, \`.toBeGreaterThan\`

**Structure**
- \`test('name', async ({ page }) => { ... })\`
- \`beforeEach(async ({ page, app }) => { ... })\`
- \`await app.reset()\` gives the app a clean slate
`;

function Tests({ run }: { run: RunResult }) {
  if (run.error) return <p className="run-error">{run.error}</p>;
  return (
    <ul className="tests">
      {run.tests.map((t: TestResult, i) => (
        <li key={i} className={t.ok ? 'ok' : 'fail'}>
          <span className="glyph" aria-hidden="true">
            {t.ok ? '✓' : '✗'}
          </span>
          <span>
            <span className="sr-only">{t.ok ? 'Passed: ' : 'Failed: '}</span>
            {t.name} <span className="ms">{t.ms}ms</span>
            {t.error && <pre className="err">{t.error}</pre>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function AutomationPanel({ lessonId, ex, onGraded }: { lessonId: string; ex: AutomationExercise; onGraded: (g: Graded) => void }) {
  const info = SANDBOXES[ex.sandbox];
  const [code, setCode] = useDraft(lessonId, ex.starter);
  const [busy, setBusy] = useState<string | null>(null);
  const [run, setRun] = useState<RunResult | null>(null);
  const [grade, setGrade] = useState<AutomationGrade | null>(null);
  const { ref, host } = useSandbox(info.title);

  const base = ex.variants.find((v) => v.expect === 'pass')!;
  const cfg = (v: Variant) => ({ app: ex.sandbox, bugs: v.bugs, opts: v.opts ?? {} });
  const showApp = () => void host.current?.mount(cfg(base));
  useEffect(showApp, [ex, host]);

  const runTests = async () => {
    setBusy('Running your tests…');
    setGrade(null);
    setRun(await host.current!.run(code, cfg(base), base.reverse));
    setBusy(null);
  };

  const checkSuite = async () => {
    setRun(null);
    setGrade(null);
    const g = await gradeAutomation(ex, code, (v) => {
      setBusy(`Running against: ${v.label}…`);
      return host.current!.run(code, cfg(v), v.reverse);
    });
    setBusy(null);
    setGrade(g);
    onGraded(g);
    showApp();
  };

  return (
    <div className="split">
      <div className="pane">
        <div className="pane-head">
          <h3>Your tests</h3>
          <button
            className="btn small"
            onClick={() => {
              if (confirm('Replace your code with the starting code?')) setCode(ex.starter);
            }}
          >
            Reset code
          </button>
        </div>
        <CodeEditor value={code} onChange={setCode} label="Test code" />
        <p className="hint">Tab indents. Press Esc, then Tab, to move out of the editor.</p>
        <div className="actions">
          <button className="btn" disabled={!!busy} onClick={runTests}>
            Run tests
          </button>
          <button className="btn primary" disabled={!!busy} onClick={checkSuite}>
            Check my suite
          </button>
          {busy && (
            <span className="busy" role="status">
              {busy}
            </span>
          )}
        </div>

        {run && (
          <div className="feedback" aria-live="polite">
            <h3>Test run on the working app</h3>
            <Tests run={run} />
            {!run.error && run.tests.every((t) => t.ok) && (
              <p className="note">
                All green here. "Check my suite" finds out whether these tests would also notice when the app breaks.
              </p>
            )}
          </div>
        )}

        {grade && (
          <div className="feedback" aria-live="polite">
            <h3>Suite check: {Math.round(grade.score * 100)}%</h3>
            <ul className="checks">
              {grade.checks.map((c) => (
                <li key={c.label} className={c.ok ? 'ok' : 'miss'}>
                  <span className="glyph" aria-hidden="true">
                    {c.ok ? '✓' : '✗'}
                  </span>
                  <span>
                    <strong>{c.label}</strong>
                    {!c.ok && <span className="why"> {c.hint}</span>}
                  </span>
                </li>
              ))}
              {grade.variants.map(({ variant: v, ok, run: r }) => (
                <li key={v.label} className={ok ? 'ok' : ok === undefined ? 'skip' : 'miss'}>
                  <span className="glyph" aria-hidden="true">
                    {ok ? '✓' : ok === undefined ? '–' : '✗'}
                  </span>
                  <span>
                    <strong>{v.label}</strong>{' '}
                    {v.expect === 'pass'
                      ? ok
                        ? 'All tests pass.'
                        : 'Tests should pass here, and they do not.'
                      : ok
                        ? 'Caught: a test failed, as it should.'
                        : ok === undefined
                          ? 'Not run until the suite is green on the working app.'
                          : 'Missed: every test still passed with this bug in the app.'}
                    {ok === false && <span className="why"> {v.hint}</span>}
                    {ok === false && v.expect === 'pass' && r && <Tests run={r} />}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="pane">
        <div className="pane-head">
          <h3>{info.title}</h3>
          <button className="btn small" disabled={!!busy} onClick={showApp}>
            Reset app
          </button>
        </div>
        <div className="frame-holder" ref={ref} />
        <details className="spec" open>
          <summary>Requirements</summary>
          <Markdown text={info.spec} />
        </details>
        <details className="spec">
          <summary>Test API cheat sheet</summary>
          <Markdown text={API_NOTES} />
        </details>
      </div>
    </div>
  );
}
