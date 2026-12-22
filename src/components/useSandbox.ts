import { useEffect, useRef } from 'react';
import { SandboxHost } from '../runner/host';

/** Creates the sandbox iframe inside the returned ref's element and hands back its host. */
export function useSandbox(title: string, onBug: (id: string) => void = () => {}) {
  const ref = useRef<HTMLDivElement>(null);
  const host = useRef<SandboxHost | null>(null);
  const bug = useRef(onBug);
  bug.current = onBug;

  useEffect(() => {
    const h = new SandboxHost(ref.current!, title, (id) => bug.current(id));
    host.current = h;
    return () => {
      h.destroy();
      host.current = null;
    };
  }, [title]);

  return { ref, host };
}
