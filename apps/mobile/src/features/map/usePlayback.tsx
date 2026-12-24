import type { RadarFrame } from '@zenith/core';
import { useCallback, useEffect, useState } from 'react';
import { FRAME_MS, frameIndex, timeAfter } from './radar-playback.ts';
import { useActive } from './useActive.tsx';

export interface Playback {
  index: number;
  playing: boolean;
  toggle: () => void;
  pause: () => void;
  step: (steps: number) => void;
}

export function usePlayback(frames: readonly RadarFrame[], busy: boolean): Playback {
  const active = useActive();
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState<string | undefined>();
  const index = frameIndex(frames, time);
  const nextTime = timeAfter(frames, index, 1);

  useEffect(() => {
    if (!playing || busy || !active || nextTime === undefined) return undefined;
    const timer = setTimeout(() => setTime(nextTime), FRAME_MS);
    return () => clearTimeout(timer);
  }, [playing, busy, active, nextTime]);

  const pause = useCallback(() => setPlaying(false), []);

  return {
    index,
    playing,
    pause,
    toggle: () => setPlaying((current) => !current),
    step: (steps) => {
      pause();
      setTime(timeAfter(frames, index, steps));
    },
  };
}
