/** Entry point of sandbox.html: renders a practice app and runs learner tests against it. */
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import type { RunResult, TestResult } from '../engine/types';
import { APPS } from '../sandboxes/apps';
import '../sandboxes/sandbox.css';
import { createPage, expect } from './pageApi';
import { BEAT_MS, GUARD, LOOP_LIMIT_MS, TEST_TIMEOUT_MS, type FromFrame, type SandboxConfig, type ToFrame } from './protocol';

const rootEl = document.getElementById('app-root')!;
const root = createRoot(rootEl);
const post = (m: FromFrame) => parent.postMessage(m, '*');

let cfg: SandboxConfig | null = null;
let epoch = 0;

/** (Re)mount the app with fresh state. */
function mount() {
  if (!cfg) return;
  const App = APPS[cfg.app];
  const bugs = new Set(cfg.bugs);
  epoch++;
  flushSync(() => root.render(<App key={epoch} bugs={bugs} opts={cfg!.opts} onBug={(id) => post({ t: 'bug', id })} />));
}

const page = createPage(() => rootEl);
const fixtures = {
  page,
  app: {
    /** Throw away all app state, as a fresh page load would. */
    reset: async () => mount(),
  },
};
type Fixtures = typeof fixtures;
type TestFn = (f: Fixtures) => unknown;

// Loop guard. A timer notes every time the event loop gets a turn; learner loops call guard() on
// each pass (see instrument.ts). If a loop has kept the thread so long that the timer could not
// fire, it is treated as endless and stopped by throwing.
let lastTurn = performance.now();
setInterval(() => (lastTurn = performance.now()), 50);
const guard = () => {
  if (performance.now() - lastTurn > LOOP_LIMIT_MS) {
    lastTurn = performance.now();
    throw new Error(`A loop ran for more than ${LOOP_LIMIT_MS / 1000} seconds without pausing, so it was stopped. Is it endless?`);
  }
};

const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Test timed out after ${ms}ms.`)), ms);
    p.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

async function runSuite(code: string, reverse: boolean): Promise<RunResult> {
  const tests: { name: string; fn: TestFn }[] = [];
  const hooks: TestFn[] = [];
  const test = (name: string, fn: TestFn) => void tests.push({ name: String(name), fn });
  const beforeEach = (fn: TestFn) => void hooks.push(fn);
  lastTurn = performance.now();
  try {
    new Function('test', 'beforeEach', 'expect', 'page', 'app', GUARD, `"use strict";\n${code}`)(
      test,
      beforeEach,
      expect,
      fixtures.page,
      fixtures.app,
      guard,
    );
  } catch (e) {
    return { tests: [], error: `Your code could not be loaded: ${message(e)}` };
  }
  if (!tests.length) {
    return { tests: [], error: 'No tests found. Define one with test("name", async ({ page }) => { ... }).' };
  }
  if (reverse) tests.reverse();
  mount();
  const results: TestResult[] = [];
  for (const t of tests) {
    if (!cfg!.opts.sharedState) mount();
    const start = (lastTurn = performance.now());
    try {
      await withTimeout(
        (async () => {
          for (const h of hooks) await h(fixtures);
          await t.fn(fixtures);
        })(),
        TEST_TIMEOUT_MS,
      );
      results.push({ name: t.name, ok: true, ms: Math.round(performance.now() - start) });
    } catch (e) {
      results.push({ name: t.name, ok: false, error: message(e), ms: Math.round(performance.now() - start) });
    }
  }
  return { tests: results };
}

window.addEventListener('message', async (e: MessageEvent<ToFrame>) => {
  if (e.source !== parent) return;
  const m = e.data;
  if (m.t === 'mount') {
    cfg = { app: m.app, bugs: m.bugs, opts: m.opts };
    mount();
  } else if (m.t === 'run') {
    cfg = { app: m.app, bugs: m.bugs, opts: m.opts };
    const result = await runSuite(m.code, m.reverse);
    post({ t: 'result', runId: m.runId, result });
  }
});

setInterval(() => post({ t: 'beat' }), BEAT_MS);
post({ t: 'ready' });
