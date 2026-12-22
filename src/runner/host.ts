import type { RunResult } from '../engine/types';
import { instrument } from './instrument';
import { HANG_MS, type FromFrame, type SandboxConfig, type ToFrame } from './protocol';

export const HUNG_ERROR =
  'The practice app stopped responding, most likely because of an endless loop in the test code. It has been restarted.';

/**
 * Parent-side handle on the sandbox iframe. The frame has no same-origin access
 * (sandbox="allow-scripts"), so learner code cannot reach this site's storage; everything goes
 * through postMessage. Loops in learner code are given guards before it is sent (instrument.ts),
 * because the frame usually shares this page's thread. As a second line of defence, in browsers
 * that give the frame its own process, a frame that stops sending heartbeats during a run is
 * thrown away and replaced.
 */
export class SandboxHost {
  private iframe!: HTMLIFrameElement;
  private ready!: Promise<void>;
  private markReady!: () => void;
  private lastBeat = 0;
  private cfg: SandboxConfig | null = null;
  private runId = 0;
  private pending: { runId: number; done: (r: RunResult) => void } | null = null;
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly container: HTMLElement,
    private readonly title: string,
    private readonly onBug: (id: string) => void,
  ) {
    window.addEventListener('message', this.onMessage);
    this.create();
  }

  private create() {
    this.ready = new Promise((res) => (this.markReady = res));
    const f = document.createElement('iframe');
    // allow-forms lets submit events fire; every form in the practice apps calls preventDefault.
    f.setAttribute('sandbox', 'allow-scripts allow-forms');
    f.title = this.title;
    f.className = 'sandbox-frame';
    f.src = `${import.meta.env.BASE_URL}sandbox.html`;
    this.container.replaceChildren(f);
    this.iframe = f;
  }

  private send(m: ToFrame) {
    this.iframe.contentWindow?.postMessage(m, '*');
  }

  private onMessage = (e: MessageEvent<FromFrame>) => {
    if (e.source !== this.iframe.contentWindow) return;
    const m = e.data;
    this.lastBeat = Date.now();
    if (m.t === 'ready') this.markReady();
    else if (m.t === 'bug') this.onBug(m.id);
    else if (m.t === 'result' && this.pending?.runId === m.runId) this.pending.done(m.result);
  };

  /** Show the app with the given bugs switched on. Resets its state. */
  async mount(cfg: SandboxConfig): Promise<void> {
    this.cfg = cfg;
    await this.ready;
    this.send({ t: 'mount', ...cfg });
  }

  /** Run learner test code against the app. Runs are queued, never concurrent. */
  run(code: string, cfg: SandboxConfig, reverse = false): Promise<RunResult> {
    const job = this.queue.then(() => this.runNow(code, cfg, reverse));
    this.queue = job.catch(() => undefined);
    return job;
  }

  private async runNow(code: string, cfg: SandboxConfig, reverse: boolean): Promise<RunResult> {
    await this.ready;
    const runId = ++this.runId;
    this.lastBeat = Date.now();
    return new Promise<RunResult>((resolve) => {
      const watchdog = setInterval(() => {
        if (document.hidden) {
          // Background tabs throttle timers; do not mistake that for a hang.
          this.lastBeat = Date.now();
        } else if (Date.now() - this.lastBeat > HANG_MS) {
          finish({ tests: [], error: HUNG_ERROR });
          this.create();
          if (this.cfg) void this.mount(this.cfg);
        }
      }, 250);
      const finish = (r: RunResult) => {
        clearInterval(watchdog);
        this.pending = null;
        resolve(r);
      };
      this.pending = { runId, done: finish };
      this.send({ t: 'run', runId, code: instrument(code), reverse, ...cfg });
    });
  }

  destroy() {
    window.removeEventListener('message', this.onMessage);
    this.pending?.done({ tests: [], error: 'Cancelled.' });
    this.iframe.remove();
  }
}
