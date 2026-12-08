import { WebGLRenderer } from 'three';
import type { GlobeRenderer } from './globe-view.ts';

const MAX_PIXEL_RATIO = 2;

export function createWebGlRenderer(): GlobeRenderer {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  return renderer;
}
