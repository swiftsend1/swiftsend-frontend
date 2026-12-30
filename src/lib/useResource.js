import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { errorMessage } from './api';

/**
 * Loads data on mount (and when `key` changes), with optional polling while
 * `poll.while(data)` holds. `reload` refetches; `setData` applies a response
 * the page already has.
 */
export function useResource(load, { key, poll } = {}) {
  const [state, setState] = useState({ data: null, error: null, loaded: false, key });
  const loadRef = useRef(load);
  const keyRef = useRef(key);
  useLayoutEffect(() => {
    loadRef.current = load;
    keyRef.current = key;
  });

  const reload = useCallback(async () => {
    const requested = keyRef.current;
    try {
      const data = await loadRef.current();
      setState({ data, error: null, loaded: true, key: requested });
    } catch (e) {
      setState((s) => ({ ...s, error: errorMessage(e), loaded: true, key: requested }));
    }
  }, []);

  useEffect(() => {
    reload();
  }, [key, reload]);

  const stale = state.key !== key;
  const data = stale ? null : state.data;
  const polling = !!poll && data !== null && poll.while(data);
  const pollMs = poll?.ms;
  useEffect(() => {
    if (!polling || !pollMs) return undefined;
    const id = setInterval(reload, pollMs);
    return () => clearInterval(id);
  }, [polling, pollMs, reload]);

  const setData = useCallback((value) => setState((s) => ({ ...s, data: value, error: null })), []);

  return { data, error: stale ? null : state.error, loading: !state.loaded || stale, reload, setData };
}
