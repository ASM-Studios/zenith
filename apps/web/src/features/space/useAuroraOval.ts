import type { ReadingState } from '../weather/reading-state.ts';
import { type AuroraOval, fetchAuroraOval } from './aurora-oval.ts';
import { useSpaceReading } from './useSpaceReading.ts';

const loadAuroraOval = () => fetchAuroraOval().then(({ reading, oval }) => ({ reading, data: oval }));

export function useAuroraOval(): ReadingState<AuroraOval> {
  return useSpaceReading(loadAuroraOval);
}
