import { useCallback, useEffect, useRef, useState } from 'react';
import {
  commitDemo,
  demoChannelName,
  type DemoCommand,
  type DemoSnapshot,
} from './session';
import type { DemoFeedback } from './appointments';

type WorkspaceState = {
  snapshot?: DemoSnapshot;
  now: number;
  storageError: boolean;
};

export function useDemoSession() {
  const [state, setState] = useState<WorkspaceState>({
    now: 0,
    storageError: false,
  });
  const queue = useRef<((command: DemoCommand) => Promise<DemoFeedback | undefined>) | null>(null);
  const run = useCallback(
    (command: DemoCommand) => queue.current?.(command) ?? Promise.resolve(undefined),
    [],
  );

  useEffect(() => {
    let mounted = true;
    let pending = Promise.resolve();
    const channel =
      typeof BroadcastChannel === 'function'
        ? new BroadcastChannel(demoChannelName)
        : null;

    queue.current = (command) => {
      const operation = pending.then(async () => {
        if (!mounted) return;
        try {
          const { snapshot, changed, feedback } = await commitDemo(command);
          if (mounted) {
            setState({ snapshot, now: Date.now(), storageError: false });
            if (changed) channel?.postMessage('changed');
          }
          return feedback;
        } catch {
          if (mounted) {
            setState((previous) => ({
              ...previous,
              now: Date.now(),
              storageError: true,
            }));
          }
        }
      });
      pending = operation.then(() => {});
      return operation;
    };

    const load = () => {
      void run({ type: 'load' });
    };
    const onVisible = () => {
      if (!document.hidden) {
        setState((previous) => ({ ...previous, now: Date.now() }));
        load();
      }
    };
    if (channel) channel.onmessage = load;
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    load();
    return () => {
      mounted = false;
      queue.current = null;
      channel?.close();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [run]);

  const expiresAt = state.snapshot?.kind === 'active' ? state.snapshot.expiresAt : null;
  useEffect(() => {
    if (expiresAt === null) return;
    const deadline = expiresAt;
    let expiryObserved = false;
    function tick() {
      const now = Date.now();
      setState((previous) => ({ ...previous, now }));
      if (now >= deadline && !expiryObserved) {
        expiryObserved = true;
        void run({ type: 'load' });
      }
    }
    const interval = window.setInterval(tick, 1000);
    const timeout = window.setTimeout(tick, Math.max(0, expiresAt - Date.now()));
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [expiresAt, run]);

  const expired =
    state.snapshot?.kind === 'expired' ||
    (expiresAt !== null && state.now >= expiresAt);
  return {
    session: !expired && state.snapshot?.kind === 'active' ? state.snapshot : null,
    expired,
    remainingSeconds:
      expiresAt === null ? 0 : Math.max(0, Math.ceil((expiresAt - state.now) / 1000)),
    storageError: state.storageError,
    now: state.now,
    run,
  };
}
