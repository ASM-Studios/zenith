import { Spherical, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { lonLatToPoint } from './geo-uv.ts';
import { ORBIT_ANGLE_STEP, ZOOM_FACTOR, orbitByKey } from './globe-orbit.ts';
import type { OrbitLimits } from './globe-orbit.ts';

const limits: OrbitLimits = {
  minDistance: 1.5,
  maxDistance: 10,
  minPolarAngle: 0.1,
  maxPolarAngle: Math.PI - 0.1,
};

const STEP_DEGREES = (ORBIT_ANGLE_STEP * 180) / Math.PI;

const cameraAbove = (longitude: number, latitude: number, distance = 3): Vector3 =>
  new Vector3(...lonLatToPoint(longitude, latitude, distance));

const sphericalOf = (position: Vector3): Spherical => new Spherical().setFromVector3(position);

describe('globe orbit by key', () => {
  test.each([
    { key: 'ArrowRight', theta: ORBIT_ANGLE_STEP, phi: 0 },
    { key: 'ArrowLeft', theta: -ORBIT_ANGLE_STEP, phi: 0 },
    { key: 'ArrowUp', theta: 0, phi: -ORBIT_ANGLE_STEP },
    { key: 'ArrowDown', theta: 0, phi: ORBIT_ANGLE_STEP },
  ])('$key turns the camera by one step at a constant distance', ({ key, theta, phi }) => {
    const position = new Vector3(1, 2, 2);
    const start = sphericalOf(position);

    expect(orbitByKey(position, key, limits)).toBe(true);

    const end = sphericalOf(position);
    expect(end.radius).toBeCloseTo(3);
    expect(end.theta - start.theta).toBeCloseTo(theta);
    expect(end.phi - start.phi).toBeCloseTo(phi);
  });

  test('moves the camera east with the right arrow so the eastern side comes into view', () => {
    const position = cameraAbove(0, 0);

    orbitByKey(position, 'ArrowRight', limits);

    expect(position.distanceTo(cameraAbove(STEP_DEGREES, 0))).toBeCloseTo(0);
  });

  test.each([
    { key: '+', start: 3, expected: 3 / ZOOM_FACTOR },
    { key: '=', start: 3, expected: 3 / ZOOM_FACTOR },
    { key: '-', start: 3, expected: 3 * ZOOM_FACTOR },
    { key: '+', start: 1.6, expected: limits.minDistance },
    { key: '-', start: 9.5, expected: limits.maxDistance },
  ])('$key from distance $start ends at distance $expected', ({ key, start, expected }) => {
    const position = new Vector3(0, 0, start);

    expect(orbitByKey(position, key, limits)).toBe(true);

    expect(position.length()).toBeCloseTo(expected);
  });

  test.each([
    { key: 'ArrowUp', y: 3, expected: limits.minPolarAngle },
    { key: 'ArrowDown', y: -3, expected: limits.maxPolarAngle },
  ])('$key stops tilting at the polar angle $expected', ({ key, y, expected }) => {
    const position = new Vector3(0, y, 0.01);

    orbitByKey(position, key, limits);

    expect(sphericalOf(position).phi).toBeCloseTo(expected);
  });

  test('ignores other keys', () => {
    const position = new Vector3(1, 2, 2);

    expect(orbitByKey(position, 'a', limits)).toBe(false);
    expect(orbitByKey(position, 'Enter', limits)).toBe(false);

    expect(position.toArray()).toEqual([1, 2, 2]);
  });
});
