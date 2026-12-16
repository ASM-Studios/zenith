import { useEffect, useState } from 'react';
import type { ReadingState } from '../weather/reading-state.ts';
import type { ParsedReading } from './space-reading.ts';

export function useSpaceReading<T>(load: () => Promise<ParsedReading<T>>): ReadingState<T> {
  const [state, setState] = useState<ReadingState<T>>({ kind: 'loading' });

  useEffect(() => {
    let current = true;
    void load()
      .then(({ reading, data }): ReadingState<T> => ({ kind: 'ready', reading, data }))
      .catch((): ReadingState<T> => ({ kind: 'unavailable' }))
      .then((next) => {
        if (current) {
          setState(next);
        }
      });
    return () => {
      current = false;
    };
  }, [load]);

  return state;
}
