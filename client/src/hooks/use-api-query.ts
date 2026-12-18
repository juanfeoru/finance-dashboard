import { useCallback, useEffect, useState } from 'react';

export type ApiQueryResult<T> = {
  data: T | undefined;
  loading: boolean;
  error: Error | undefined;
  retry: () => void;
};

type QueryState<T> = {
  loader: (signal: AbortSignal) => Promise<T>;
  attempt: number;
  status: 'pending' | 'success' | 'error';
  data: T | undefined;
  error: Error | undefined;
};

export function useApiQuery<T>(loader: (signal: AbortSignal) => Promise<T>): ApiQueryResult<T> {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<QueryState<T>>({
    loader,
    attempt: 0,
    status: 'pending',
    data: undefined,
    error: undefined,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    loader(controller.signal).then(
      (data) => {
        if (!active) {
          return;
        }

        setState({ loader, attempt, status: 'success', data, error: undefined });
      },
      (caught: unknown) => {
        if (!active) {
          return;
        }

        setState({
          loader,
          attempt,
          status: 'error',
          data: undefined,
          error: caught instanceof Error ? caught : new Error('No se pudo completar la solicitud.'),
        });
      },
    );

    return () => {
      active = false;
      controller.abort();
    };
  }, [loader, attempt]);

  const isCurrent = state.loader === loader && state.attempt === attempt;

  const retry = useCallback(() => {
    setAttempt((value) => value + 1);
  }, []);

  return {
    data: isCurrent && state.status === 'success' ? state.data : undefined,
    error: isCurrent && state.status === 'error' ? state.error : undefined,
    loading: !isCurrent || state.status === 'pending',
    retry,
  };
}
