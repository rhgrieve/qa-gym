import type { ComponentType } from 'react';
import type { SandboxId, SandboxOpts } from '../engine/types';
import { CartApp } from './cart';
import { SignupApp } from './signup';
import { TasksApp } from './tasks';

export interface AppProps {
  /** Seeded bugs that are switched on. */
  bugs: ReadonlySet<string>;
  opts: SandboxOpts;
  /** Call when a seeded bug has produced wrong behaviour the user could observe. */
  onBug: (id: string) => void;
}

export const APPS: Record<SandboxId, ComponentType<AppProps>> = {
  signup: SignupApp,
  cart: CartApp,
  tasks: TasksApp,
};
