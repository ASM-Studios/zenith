import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  LinearFilter,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  RepeatWrapping,
  Scene,
  SphereGeometry,
} from 'three';
import type { GlobeColors } from './globe-colors.ts';
import { graticuleSegments } from './graticule.ts';
import { landOutlineSegments } from './land-outlines.ts';

export interface OverlayImage {
  data: Uint8Array;
  width: number;
  height: number;
}

export interface GlobeScene {
  scene: Scene;
  setColors(colors: GlobeColors): void;
  setOverlay(image: OverlayImage | null): void;
  dispose(): void;
}

const OCEAN_RADIUS = 1;
const GRATICULE_RADIUS = 1.001;
const LAND_RADIUS = 1.002;
const OVERLAY_RADIUS = 1.01;
export const OVERLAY_NAME = 'aurora-overlay';
const graticulePositions = graticuleSegments(GRATICULE_RADIUS);
const landPositions = landOutlineSegments(LAND_RADIUS);

function overlayTexture({ data, width, height }: OverlayImage): DataTexture {
  const texture = new DataTexture(data, width, height);
  texture.wrapS = RepeatWrapping;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function lines(positions: Float32Array): LineSegments<BufferGeometry, LineBasicMaterial> {
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  return new LineSegments(geometry, new LineBasicMaterial());
}

export function createGlobeScene(colors: GlobeColors): GlobeScene {
  const ocean = new Mesh(new SphereGeometry(OCEAN_RADIUS, 64, 32), new MeshBasicMaterial());
  const graticule = lines(graticulePositions);
  const land = lines(landPositions);
  const overlay = new Mesh(
    new SphereGeometry(OVERLAY_RADIUS, 64, 32),
    new MeshBasicMaterial({ transparent: true, depthWrite: false, visible: false }),
  );
  overlay.name = OVERLAY_NAME;
  const scene = new Scene();
  scene.add(ocean, graticule, land, overlay);

  function setColors(next: GlobeColors): void {
    ocean.material.color.set(next.ocean);
    graticule.material.color.set(next.graticule);
    land.material.color.set(next.land);
  }

  function setOverlay(image: OverlayImage | null): void {
    overlay.material.map?.dispose();
    overlay.material.map = image ? overlayTexture(image) : null;
    overlay.material.visible = image !== null;
    overlay.material.needsUpdate = true;
  }

  function dispose(): void {
    overlay.material.map?.dispose();
    for (const object of [ocean, graticule, land, overlay]) {
      object.geometry.dispose();
      object.material.dispose();
    }
  }

  setColors(colors);
  return { scene, setColors, setOverlay, dispose };
}
