import { MathUtils, Spherical } from 'three';
import type { Vector3 } from 'three';

export interface OrbitLimits {
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
}

export const ORBIT_ANGLE_STEP = MathUtils.degToRad(5);
export const ZOOM_FACTOR = 1.1;

function orbitStep(spherical: Spherical, key: string): boolean {
  switch (key) {
    case 'ArrowLeft':
      spherical.theta -= ORBIT_ANGLE_STEP;
      return true;
    case 'ArrowRight':
      spherical.theta += ORBIT_ANGLE_STEP;
      return true;
    case 'ArrowUp':
      spherical.phi -= ORBIT_ANGLE_STEP;
      return true;
    case 'ArrowDown':
      spherical.phi += ORBIT_ANGLE_STEP;
      return true;
    case '+':
    case '=':
      spherical.radius /= ZOOM_FACTOR;
      return true;
    case '-':
      spherical.radius *= ZOOM_FACTOR;
      return true;
    default:
      return false;
  }
}

export function orbitByKey(position: Vector3, key: string, limits: OrbitLimits): boolean {
  const spherical = new Spherical().setFromVector3(position);
  if (!orbitStep(spherical, key)) return false;
  spherical.phi = MathUtils.clamp(spherical.phi, limits.minPolarAngle, limits.maxPolarAngle);
  spherical.radius = MathUtils.clamp(spherical.radius, limits.minDistance, limits.maxDistance);
  position.setFromSpherical(spherical);
  return true;
}
