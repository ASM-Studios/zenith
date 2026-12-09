import { afterEach, describe, expect, test, vi } from 'vitest';
import { supportsWebGl } from './webgl-support.ts';

const getExtension = vi.fn<(name: string) => WEBGL_lose_context | null>();

const fakeContext = Object.assign(
  {
    canvas: document.createElement('canvas'),
    transferFromImageBitmap: (): void => undefined,
  } satisfies ImageBitmapRenderingContext,
  { getExtension },
);

function stubGetContext(implementation: (kind: string) => RenderingContext | null): void {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(implementation);
}

afterEach(() => {
  vi.restoreAllMocks();
  getExtension.mockReset();
});

describe('webgl support', () => {
  test.each([
    { available: 'webgl2', supported: true },
    { available: 'webgl', supported: true },
    { available: 'none', supported: false },
  ])('reports $supported when only $available is available', ({ available, supported }) => {
    getExtension.mockReturnValue(null);
    stubGetContext((kind) => (kind === available ? fakeContext : null));

    expect(supportsWebGl()).toBe(supported);
  });

  test('releases the probe context when the lose context extension exists', () => {
    const loseContext = vi.fn<() => void>();
    getExtension.mockReturnValue({ loseContext, restoreContext: () => undefined });
    stubGetContext(() => fakeContext);

    expect(supportsWebGl()).toBe(true);

    expect(getExtension).toHaveBeenCalledWith('WEBGL_lose_context');
    expect(loseContext).toHaveBeenCalledOnce();
  });

  test('reports no support when creating a context throws', () => {
    stubGetContext(() => {
      throw new Error('context creation failed');
    });

    expect(supportsWebGl()).toBe(false);
  });
});
