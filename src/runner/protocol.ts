import type { RunResult, SandboxId, SandboxOpts } from '../engine/types';

export interface SandboxConfig {
  app: SandboxId;
  bugs: string[];
  opts: SandboxOpts;
}

export type ToFrame =
  | ({ t: 'mount' } & SandboxConfig)
  | ({ t: 'run'; runId: number; code: string; reverse: boolean } & SandboxConfig);

export type FromFrame =
  | { t: 'ready' }
  | { t: 'beat' }
  | { t: 'bug'; id: string }
  | { t: 'result'; runId: number; result: RunResult };

export const BEAT_MS = 200;
/** No heartbeat for this long during a run means the frame is stuck in learner code. */
export const HANG_MS = 3000;
export const TEST_TIMEOUT_MS = 6000;
/** A learner loop that holds the thread this long is stopped. */
export const LOOP_LIMIT_MS = 1500;
/** Name of the guard function that instrument.ts calls from learner loops. */
export const GUARD = '__guard';
