import type { Camera, Scene } from 'three';
import { PerspectiveCamera } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { lonLatToPoint } from './geo-uv.ts';
import { readGlobeColors, watchColorScheme } from './globe-colors.ts';
import type { OrbitLimits } from './globe-orbit.ts';
import { orbitByKey } from './globe-orbit.ts';
import type { OverlayImage } from './globe-scene.ts';
import { createGlobeScene } from './globe-scene.ts';

export interface GlobeRenderer {
  domElement: HTMLCanvasElement;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  render(scene: Scene, camera: Camera): void;
  dispose(): void;
}

export type RendererFactory = () => GlobeRenderer;

export interface GlobeView {
  setOverlay(image: OverlayImage | null): void;
  dispose(): void;
}

const orbitLimits: OrbitLimits = {
  minDistance: 1.6,
  maxDistance: 6,
  minPolarAngle: 0.1,
  maxPolarAngle: Math.PI - 0.1,
};

const START_LONGITUDE = 2;
const START_LATITUDE = 40;
const START_DISTANCE = 4;

export function mountGlobeView(container: HTMLElement, createRenderer: RendererFactory): GlobeView {
  const renderer = createRenderer();
  const globe = createGlobeScene(readGlobeColors());
  const camera = new PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(...lonLatToPoint(START_LONGITUDE, START_LATITUDE, START_DISTANCE));
  camera.lookAt(0, 0, 0);
  container.append(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = false;
  controls.rotateSpeed = 0.5;
  Object.assign(controls, orbitLimits);

  function render(): void {
    renderer.render(globe.scene, camera);
  }

  function resize(): void {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  }

  function onKeyDown(event: KeyboardEvent): void {
    if (!orbitByKey(camera.position, event.key, orbitLimits)) return;
    event.preventDefault();
    controls.update();
  }

  const unwatchScheme = watchColorScheme(() => {
    globe.setColors(readGlobeColors());
    render();
  });
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  controls.addEventListener('change', render);
  container.addEventListener('keydown', onKeyDown);

  function setOverlay(image: OverlayImage | null): void {
    globe.setOverlay(image);
    render();
  }

  function dispose(): void {
    container.removeEventListener('keydown', onKeyDown);
    controls.removeEventListener('change', render);
    resizeObserver.disconnect();
    unwatchScheme();
    controls.dispose();
    globe.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { setOverlay, dispose };
}
