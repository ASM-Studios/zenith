import { describe, expect, it } from 'vitest';
import { settledFrame } from './settled-frame.ts';

const painted = (value: number) => new Uint8Array(40_000).fill(value);
const blank = new Uint8Array(24_000);

function cameraShowing(...frames: Uint8Array[]) {
  let index = -1;
  return {
    capture: () => frames[Math.min(index, frames.length - 1)] ?? blank,
    wait: async () => {
      index += 1;
    },
  };
}

describe('settledFrame', () => {
  it('waits until two captures in a row are the same', async () => {
    const camera = cameraShowing(painted(1), painted(2), painted(3), painted(3));
    expect(await settledFrame(camera, [], 5)).toEqual(painted(3));
  });

  it('gives up on a screen that never stops moving', async () => {
    const camera = cameraShowing(painted(1), painted(2), painted(3));
    expect(await settledFrame(camera, [], 3)).toBeUndefined();
  });

  it('refuses a blank screen however long it stays', async () => {
    expect(await settledFrame(cameraShowing(blank), [], 5)).toBeUndefined();
  });

  it('refuses the image of an earlier screen, which means the link did not open', async () => {
    expect(await settledFrame(cameraShowing(painted(1)), [painted(1)], 5)).toBeUndefined();
  });
});
