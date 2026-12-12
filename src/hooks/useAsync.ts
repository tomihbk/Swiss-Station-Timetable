import { useCallback, useEffect, useState } from 'react';

export interface AsyncState<T> {
  data?: T;
  error?: Error;
  loading: boolean;
  /** Date.now() of the last successful load */
  updatedAt?: number;
  reload: () => void;
}

/**
 * Runs `fn` whenever `key` changes (or on reload), aborting the previous run.
 * Pass key = null to skip.
 */
export function useAsync<T>(fn: (signal: AbortSignal) => Promise<T>, key: string | null): AsyncState<T> {
  const [state, setState] = useState<{ data?: T; error?: Error; loading: boolean; updatedAt?: number }>({ loading: key !== null });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (key === null) {
      setState({ loading: false });
      return;
    }
    const ctrl = new AbortController();
    setState((s) => ({ data: s.data, updatedAt: s.updatedAt, loading: true }));
    fn(ctrl.signal).then(
      (data) => !ctrl.signal.aborted && setState({ data, loading: false, updatedAt: Date.now() }),
      (error: Error) => !ctrl.signal.aborted && setState({ error, loading: false }),
    );
    return () => ctrl.abort();
    // `fn` is intentionally keyed by `key`
  }, [key, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, reload };
}
