import type { RadarFrame } from '@zenith/core';
import { useCallback, useEffect, useState } from 'react';
import { useDocumentVisible } from './useDocumentVisible.ts';

export const FRAME_MS = 1000;

export interface Playback {
  index: number;
  playing: boolean;
  toggle: () => void;
  pause: () => void;
  seek: (index: number) => void;
}

export function usePlayback(frames: readonly RadarFrame[], busy: boolean): Playback {
  const visible = useDocumentVisible();
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState<string | undefined>();
  const chosen = frames.findIndex((frame) => frame.time === time);
  const index = chosen === -1 ? frames.length - 1 : chosen;
  const nextTime = frames[(index + 1) % frames.length]?.time;

  useEffect(() => {
    if (!playing || busy || !visible || nextTime === undefined) return undefined;
    const timer = setTimeout(() => setTime(nextTime), FRAME_MS);
    return () => clearTimeout(timer);
  }, [playing, busy, visible, nextTime]);

  const pause = useCallback(() => setPlaying(false), []);

  return {
    index,
    playing,
    pause,
    toggle: () => setPlaying((current) => !current),
    seek: (position) => {
      pause();
      setTime(frames[position]?.time);
    },
  };
}
