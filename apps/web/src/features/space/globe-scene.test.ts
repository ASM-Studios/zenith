import { LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import type { BufferGeometry, Object3D, Scene } from 'three';
import { describe, expect, test, vi } from 'vitest';
import type { GlobeColors } from './globe-colors.ts';
import { createGlobeScene } from './globe-scene.ts';
import type { GlobeScene } from './globe-scene.ts';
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

function radii(part: GlobePart): number[] {
  return pointRadii(part.geometry.getAttribute('position').array);
}

function hexColor(part: GlobePart): string {
  return `#${part.material.color.getHexString()}`;
}

describe('createGlobeScene', () => {
  test('holds an ocean sphere, the graticule and the land outlines', () => {
    const { scene } = createGlobeScene(COLORS);
    const { ocean, graticule, land } = partsOf(scene);
    expect(scene.children).toHaveLength(3);
    expect(ocean).toBeInstanceOf(Mesh);
    expect(ocean.geometry).toBeInstanceOf(SphereGeometry);
    expect(graticule).toBeInstanceOf(LineSegments);
    expect(land).toBeInstanceOf(LineSegments);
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

  test('disposes every geometry and material', () => {
    const globe = createGlobeScene(COLORS);
    const spies = Object.values(partsOf(globe.scene)).flatMap((part) => [
      vi.spyOn(part.geometry, 'dispose'),
      vi.spyOn(part.material, 'dispose'),
    ]);
    globe.dispose();
    for (const spy of spies) {
      expect(spy).toHaveBeenCalledOnce();
    }
  });
});
