import { useEffect, useState } from 'react';

export type AsyncState<T> = { status: 'loading' } | { status: 'ok'; data: T } | { status: 'error'; message: string };

/** Ejecuta una carga y la repite cuando cambian las dependencias; ignora respuestas de cargas viejas. */
export function useAsync<T>(load: () => Promise<T>, deps: unknown[]): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({ status: 'loading' });
  useEffect(() => {
    let alive = true;
    load().then(
      (data) => alive && setState({ status: 'ok', data }),
      () => alive && setState({ status: 'error', message: 'No pudimos cargar. Intenta de nuevo' }),
    );
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- las dependencias las define quien llama.
  }, deps);
  return state;
}
