import {
  DataTexture,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
  SphereGeometry,
} from 'three';
import type { BufferGeometry, Object3D, Scene } from 'three';
import { describe, expect, test, vi } from 'vitest';
import type { GlobeColors } from './globe-colors.ts';
import { createGlobeScene } from './globe-scene.ts';
import type { GlobeScene } from './globe-scene.ts';
import { overlayImage, overlayMesh } from './globe-test-doubles.ts';
import { pointRadii } from './sphere-test-points.ts';

const COLORS: GlobeColors = { ocean: '#102030', land: '#a0b0c0', graticule: '#405060' };
const NEXT_COLORS: GlobeColors = { ocean: '#ffeedd', land: '#123456', graticule: '#abcdef' };

type GlobePart = Object3D & { geometry: BufferGeometry; material: MeshBasicMaterial | LineBasicMaterial };

function isGlobePart(object: Object3D | undefined): object is GlobePart {
  return (
    (object instanceof Mesh || object instanceof LineSegments) &&
    (object.material instanceof MeshBasicMaterial || object.material instanceof LineBasicMaterial)
  );
}

function partsOf(scene: Scene): { ocean: GlobePart; graticule: GlobePart; land: GlobePart } {
  const [ocean, graticule, land] = scene.children;
  if (!isGlobePart(ocean) || !isGlobePart(graticule) || !isGlobePart(land)) {
    throw new Error('globe scene is missing a part');
  }
  return { ocean, graticule, land };
}

function overlayMap(globe: GlobeScene): DataTexture {
  const { map } = overlayMesh(globe.scene).material;
  if (!(map instanceof DataTexture)) throw new Error('the overlay has no texture');
  return map;
}

function radii(part: GlobePart): number[] {
  return pointRadii(part.geometry.getAttribute('position').array);
}

function hexColor(part: GlobePart): string {
  return `#${part.material.color.getHexString()}`;
}

describe('createGlobeScene', () => {
  test('holds an ocean sphere, the graticule, the land outlines and the overlay', () => {
    const { scene } = createGlobeScene(COLORS);
    const { ocean, graticule, land } = partsOf(scene);
    const overlay = overlayMesh(scene);
    expect(scene.children).toHaveLength(4);
    expect(ocean).toBeInstanceOf(Mesh);
    expect(ocean.geometry).toBeInstanceOf(SphereGeometry);
    expect(graticule).toBeInstanceOf(LineSegments);
    expect(land).toBeInstanceOf(LineSegments);
    expect(overlay.material.visible).toBe(false);
    expect(overlay.material.map).toBeNull();
  });

  test('draws the land above the graticule above the ocean', () => {
    const { ocean, graticule, land } = partsOf(createGlobeScene(COLORS).scene);
    const oceanRadius = Math.max(...radii(ocean));
    expect(oceanRadius).toBeCloseTo(1, 6);
    expect(Math.min(...radii(graticule))).toBeGreaterThan(oceanRadius);
    expect(Math.min(...radii(land))).toBeGreaterThan(Math.max(...radii(graticule)));
  });

  test.each([
    { when: 'at creation', repaint: (): void => undefined, expected: COLORS },
    {
      when: 'after setColors',
      repaint: (globe: GlobeScene): void => globe.setColors(NEXT_COLORS),
      expected: NEXT_COLORS,
    },
  ])('paints each part with its colour $when', ({ repaint, expected }) => {
    const globe = createGlobeScene(COLORS);
    repaint(globe);
    const { ocean, graticule, land } = partsOf(globe.scene);
    expect({ ocean: hexColor(ocean), graticule: hexColor(graticule), land: hexColor(land) }).toEqual(expected);
  });

  test('lays the overlay image on a sphere above the land', () => {
    const globe = createGlobeScene(COLORS);
    const image = overlayImage();

    globe.setOverlay(image);

    const { land } = partsOf(globe.scene);
    const overlay = overlayMesh(globe.scene);
    expect(Math.min(...radii(overlay))).toBeGreaterThan(Math.max(...radii(land)));
    expect(overlay.material.visible).toBe(true);
    expect(overlay.material.transparent).toBe(true);
    const map = overlayMap(globe);
    expect(map.image).toEqual({ data: image.data, width: 4, height: 2 });
    expect(map.wrapS).toBe(RepeatWrapping);
  });

  test('replaces and releases the previous overlay texture', () => {
    const globe = createGlobeScene(COLORS);
    globe.setOverlay(overlayImage());
    const first = overlayMap(globe);
    const release = vi.spyOn(first, 'dispose');

    globe.setOverlay(overlayImage(8, 4));

    expect(release).toHaveBeenCalledOnce();
    const second = overlayMap(globe);
    expect(second).not.toBe(first);
    expect(second.image.width).toBe(8);
  });

  test.each([
    { when: 'it is cleared', release: (globe: GlobeScene): void => globe.setOverlay(null), shown: false },
    { when: 'the globe is disposed', release: (globe: GlobeScene): void => globe.dispose(), shown: true },
  ])('releases the overlay texture when $when', ({ release, shown }) => {
    const globe = createGlobeScene(COLORS);
    globe.setOverlay(overlayImage());
    const dispose = vi.spyOn(overlayMap(globe), 'dispose');

    release(globe);

    expect(dispose).toHaveBeenCalledOnce();
    expect(overlayMesh(globe.scene).material.visible).toBe(shown);
  });

  test('disposes every geometry and material', () => {
    const globe = createGlobeScene(COLORS);
    const parts: GlobePart[] = [...Object.values(partsOf(globe.scene)), overlayMesh(globe.scene)];
    const spies = parts.flatMap((part) => [vi.spyOn(part.geometry, 'dispose'), vi.spyOn(part.material, 'dispose')]);
    globe.dispose();
    for (const spy of spies) {
      expect(spy).toHaveBeenCalledOnce();
    }
  });
});
