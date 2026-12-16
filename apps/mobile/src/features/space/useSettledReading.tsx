import { useEffect, useState } from 'react';
import { settle, type ReadingState, type SpaceReading } from './reading-state.ts';

export function useSettledReading<T>(load: () => Promise<SpaceReading<T>>): ReadingState<T> {
  const [state, setState] = useState<ReadingState<T>>({ kind: 'loading' });

  useEffect(() => {
    let current = true;
    void settle(load).then((next) => {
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
