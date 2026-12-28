import { useCallback, useEffect, useState } from 'react';
import { request, toApiError, type ApiError } from '../api/client';

interface FetchState<T> {
  data: T | null;
  error: ApiError | null;
  loading: boolean;
}

/** Loads an API path. Earlier data stays visible while a new path or a reload is in flight. */
export function useFetch<T>(path: string) {
  const [state, setState] = useState<FetchState<T>>({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true }));

    // Optional: avoids the extra cancelled request that StrictMode causes in development.
    // To use it, uncomment this block and remove the `request<T>(...)` line below it.
    // Promise.resolve()
    //   .then(() => {
    //     controller.signal.throwIfAborted();
    //     return request<T>(path, { signal: controller.signal });
    //   })
    request<T>(path, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setState({ data, error: null, loading: false });
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setState({ data: null, error: toApiError(error), loading: false });
        }
      });

    return () => controller.abort();
  }, [path, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  return { ...state, reload };
}
