import { useEffect, useState } from 'react';

import { getJson } from '@/lib/api';

type State<T> = { data: T | null; error: string | null; loading: boolean };

/** Fetches JSON from an API path and refetches when the path changes. Pass null to skip. */
export function useApi<T>(path: string | null): State<T> {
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
  }, [path]);

  return { data: state.data, error: state.error, loading: state.loading };
}
