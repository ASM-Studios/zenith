import { SphereGeometry } from 'three';
import { describe, expect, test } from 'vitest';
import { lonLatToPoint, lonLatToUv } from './geo-uv.ts';

const expectPointCloseTo = (actual: readonly number[], expected: readonly number[]): void => {
  actual.forEach((value, index) => expect(value).toBeCloseTo(expected[index] ?? Number.NaN, 6));
};

describe('lonLatToUv', () => {
  test('places longitude 0 on the +X axis at u 0.5', () => {
    expect(lonLatToUv(0, 0).u).toBe(0.5);
    expectPointCloseTo(lonLatToPoint(0, 0), [1, 0, 0]);
  });

  test('puts latitude -90 at v 0 and latitude 90 at v 1', () => {
    expect(lonLatToUv(0, -90).v).toBe(0);
    expect(lonLatToUv(0, 90).v).toBe(1);
  });
});

describe('lonLatToPoint', () => {
  test('matches the vertex SphereGeometry puts at the same uv', () => {
    const geometry = new SphereGeometry(1, 36, 18);
    const position = geometry.getAttribute('position');
    const uv = geometry.getAttribute('uv');
    let checked = 0;
    for (let index = 0; index < position.count; index += 1) {
      const v = uv.getY(index);
      if (v === 0 || v === 1) continue;
      const longitude = uv.getX(index) * 360 - 180;
      const latitude = v * 180 - 90;
      expectPointCloseTo(lonLatToPoint(longitude, latitude), [
        position.getX(index),
        position.getY(index),
        position.getZ(index),
      ]);
      checked += 1;
    }
    expect(checked).toBe(37 * 17);
  });

  test('scales the point by the radius', () => {
    const unit = lonLatToPoint(40, 25);
    lonLatToPoint(40, 25, 3).forEach((value, index) => expect(value).toBeCloseTo((unit[index] ?? Number.NaN) * 3, 6));
  });
});
