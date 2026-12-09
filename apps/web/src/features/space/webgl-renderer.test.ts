import { afterEach, describe, expect, test, vi } from 'vitest';
import type * as Three from 'three';
import { createWebGlRenderer } from './webgl-renderer.ts';

const { constructorSpy, setPixelRatio } = vi.hoisted(() => ({
  constructorSpy: vi.fn<(parameters: unknown) => void>(),
  setPixelRatio: vi.fn<(value: number) => void>(),
}));

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof Three>()),
  WebGLRenderer: class {
    setPixelRatio = setPixelRatio;
    constructor(parameters: unknown) {
      constructorSpy(parameters);
    }
  },
}));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('createWebGlRenderer', () => {
  test.each([1, 2])('builds an antialiased transparent renderer at device pixel ratio %d', (ratio) => {
    vi.stubGlobal('devicePixelRatio', ratio);

    createWebGlRenderer();

    expect(constructorSpy).toHaveBeenCalledWith({ antialias: true, alpha: true });
    expect(setPixelRatio).toHaveBeenCalledWith(ratio);
  });

  test('caps the pixel ratio at 2 on denser screens', () => {
    vi.stubGlobal('devicePixelRatio', 3);

    createWebGlRenderer();

    expect(setPixelRatio).toHaveBeenCalledWith(2);
  });
});
