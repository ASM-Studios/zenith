import {
  BufferAttribute,
  BufferGeometry,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  Scene,
  SphereGeometry,
} from 'three';
import type { GlobeColors } from './globe-colors.ts';
import { graticuleSegments } from './graticule.ts';
import { landOutlineSegments } from './land-outlines.ts';

export interface GlobeScene {
  scene: Scene;
  setColors(colors: GlobeColors): void;
  dispose(): void;
}

const OCEAN_RADIUS = 1;
const GRATICULE_RADIUS = 1.001;
const LAND_RADIUS = 1.002;
const graticulePositions = graticuleSegments(GRATICULE_RADIUS);
const landPositions = landOutlineSegments(LAND_RADIUS);

function lines(positions: Float32Array): LineSegments<BufferGeometry, LineBasicMaterial> {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  return new LineSegments(geometry, new LineBasicMaterial());
}

export function createGlobeScene(colors: GlobeColors): GlobeScene {
  const ocean = new Mesh(new SphereGeometry(OCEAN_RADIUS, 64, 32), new MeshBasicMaterial());
  const graticule = lines(graticulePositions);
  const land = lines(landPositions);
  const scene = new Scene();
  scene.add(ocean, graticule, land);

  function setColors(next: GlobeColors): void {
    ocean.material.color.set(next.ocean);
    graticule.material.color.set(next.graticule);
    land.material.color.set(next.land);
  }

  function dispose(): void {
    for (const object of [ocean, graticule, land]) {
      object.geometry.dispose();
      object.material.dispose();
    }
  }

  setColors(colors);
  return { scene, setColors, dispose };
}
