export type Frame = Uint8Array;

export interface FrameCamera {
  capture: () => Frame;
  wait: () => Promise<void>;
}

const blankFrameBytes = 30_000;

export function sameFrame(a: Frame, b: Frame): boolean {
  return a.length === b.length && a.every((byte, index) => byte === b[index]);
}

export async function settledFrame(
  camera: FrameCamera,
  earlier: Frame[],
  attempts: number,
  previous?: Frame,
): Promise<Frame | undefined> {
  if (attempts === 0) {
    return undefined;
  }
  await camera.wait();
  const frame = camera.capture();
  const settled = previous !== undefined && sameFrame(frame, previous);
  const painted = frame.length > blankFrameBytes;
  if (settled && painted && !earlier.some((other) => sameFrame(frame, other))) {
    return frame;
  }
  return settledFrame(camera, earlier, attempts - 1, frame);
}
