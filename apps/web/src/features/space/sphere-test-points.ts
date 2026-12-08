import type { TypedArray } from 'three';
import { Vector3 } from 'three';

export function pointRadii(positions: TypedArray): number[] {
  return Array.from({ length: positions.length / 3 }, (_, index) =>
    new Vector3().fromArray(positions, index * 3).length(),
  );
}
