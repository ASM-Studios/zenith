import type { RadarFrame } from '@zenith/core';

export const FRAME_MS = 1000;

export function frameIndex(frames: readonly RadarFrame[], time: string | undefined): number {
  const chosen = frames.findIndex((frame) => frame.time === time);
  return chosen === -1 ? frames.length - 1 : chosen;
}

export function timeAfter(frames: readonly RadarFrame[], index: number, steps: number): string | undefined {
  return frames[(index + steps + frames.length) % frames.length]?.time;
}
