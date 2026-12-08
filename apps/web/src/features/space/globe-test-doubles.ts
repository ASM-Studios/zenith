import { Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import type { Object3D, Scene } from 'three';
import { assert, vi } from 'vitest';
import { OVERLAY_NAME } from './globe-scene.ts';
import type { OverlayImage } from './globe-scene.ts';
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

export function overlayImage(width = 4, height = 2): OverlayImage {
  return { data: new Uint8Array(width * height * 4).fill(128), width, height };
}

function isOverlayMesh(object: Object3D | undefined): object is Mesh<SphereGeometry, MeshBasicMaterial> {
  return (
    object instanceof Mesh && object.geometry instanceof SphereGeometry && object.material instanceof MeshBasicMaterial
  );
}

export function overlayMesh(scene: Scene): Mesh<SphereGeometry, MeshBasicMaterial> {
  const overlay = scene.getObjectByName(OVERLAY_NAME);
  assert(isOverlayMesh(overlay), 'the globe has no overlay');
  return overlay;
}
