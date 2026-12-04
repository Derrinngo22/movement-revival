import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { getJson } from '@/lib/api';

type State<T> = { data: T | null; error: string | null; loading: boolean };
type Result<T> = State<T> & { reload: () => void };

/** Fetches JSON from an API path and refetches when the path changes or reload() is called. Pass null to skip. */
export function useApi<T>(path: string | null): Result<T> {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<State<T> & { path: string | null }>({
    data: null,
    error: null,
    loading: path !== null,
    path,
  });

  // Reset during render when the path changes (avoids setState inside the effect body).
  if (state.path !== path) {
    setState({ data: state.data, error: null, loading: path !== null, path });
  }

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    getJson<T>(path)
      .then((data) => !cancelled && setState({ data, error: null, loading: false, path }))
      .catch(
        (e: Error) => !cancelled && setState({ data: null, error: e.message, loading: false, path }),
      );
    return () => {
      cancelled = true;
    };
  }, [path, version]);

  // Refetch in the background, keeping the current data on screen.
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { data: state.data, error: state.error, loading: state.loading, reload };
}

/** Calls reload() each time the screen regains focus (not on first focus, which already fetched). */
export function useReloadOnFocus(reload: () => void) {
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      reload();
    }, [reload]),
  );
}
