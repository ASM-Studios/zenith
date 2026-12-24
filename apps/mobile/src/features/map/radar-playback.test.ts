import { expect, it } from 'vitest';
import { frameIndex, timeAfter } from './radar-playback.ts';

const frames = ['10:00', '10:20', '10:40'].map((time) => ({ time, tileUrl: `https://radar.test/${time}` }));

it('shows the latest image until one is chosen', () => {
  expect(frameIndex(frames, undefined)).toBe(2);
});

it('keeps the chosen image after a refresh, and the latest once it is gone', () => {
  expect(frameIndex(frames, '10:20')).toBe(1);
  expect(frameIndex(frames, '08:00')).toBe(2);
});

it('loops in both directions', () => {
  expect(timeAfter(frames, 2, 1)).toBe('10:00');
  expect(timeAfter(frames, 0, -1)).toBe('10:40');
});

it('has no image to go to without frames', () => {
  expect(timeAfter([], frameIndex([], undefined), 1)).toBeUndefined();
});
