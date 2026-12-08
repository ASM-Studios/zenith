import { vi } from 'vitest';
import type { GlobeRenderer } from './globe-view.ts';

export function fakeRenderer() {
  return {
    domElement: document.createElement('canvas'),
    setSize: vi.fn<GlobeRenderer['setSize']>(),
    render: vi.fn<GlobeRenderer['render']>(),
    dispose: vi.fn<GlobeRenderer['dispose']>(),
  } satisfies GlobeRenderer;
}

export function stubResizeObserver() {
  class RecordingResizeObserver {
    static readonly instances: RecordingResizeObserver[] = [];
    readonly observed: Element[] = [];
    disconnected = false;
    readonly callback: () => void;

    constructor(callback: () => void) {
      this.callback = callback;
      RecordingResizeObserver.instances.push(this);
    }

    observe(target: Element): void {
      this.observed.push(target);
    }

    disconnect(): void {
      this.disconnected = true;
    }
  }

  vi.stubGlobal('ResizeObserver', RecordingResizeObserver);

  return {
    instances: RecordingResizeObserver.instances,
    fire: (): void => RecordingResizeObserver.instances.forEach((observer) => observer.callback()),
  };
}

interface FakeMediaQueryList {
  matches: boolean;
  media: string;
  addEventListener(type: string, listener: () => void): void;
  removeEventListener(type: string, listener: () => void): void;
}

export function stubColorScheme() {
  const listeners = new Set<() => void>();
  const matchMedia = vi.fn<(media: string) => FakeMediaQueryList>((media) => ({
    matches: false,
    media,
    addEventListener: (_type: string, listener: () => void) => {
      listeners.add(listener);
    },
    removeEventListener: (_type: string, listener: () => void) => {
      listeners.delete(listener);
    },
  }));
  vi.stubGlobal('matchMedia', matchMedia);

  return {
    matchMedia,
    fire: (): void => listeners.forEach((listener) => listener()),
    listenerCount: (): number => listeners.size,
  };
}
