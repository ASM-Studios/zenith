import { useEffect, useState } from 'react';
import type { ReadingState } from '../weather/reading-state.ts';
import { type AuroraOval, fetchAuroraOval } from './aurora-oval.ts';

export function useAuroraOval(): ReadingState<AuroraOval> {
  const [state, setState] = useState<ReadingState<AuroraOval>>({ kind: 'loading' });

  useEffect(() => {
    let current = true;
    void fetchAuroraOval()
      .then(({ reading, oval }): ReadingState<AuroraOval> => ({ kind: 'ready', reading, data: oval }))
      .catch((): ReadingState<AuroraOval> => ({ kind: 'unavailable' }))
      .then((next) => {
        if (current) {
          setState(next);
        }
      });
    return () => {
      current = false;
    };
  }, []);

  return state;
}
