import { describe, expect, it } from 'vitest';
import { project } from './map-camera.ts';
import { AT_REST, followTouches, settleCamera, type MapTouch } from './touch-transform.ts';

const touch = (id: string, x: number, y: number): MapTouch => ({ id, x, y });
const view = { width: 400, height: 300 };
const camera = { center: { latitude: 0, longitude: 0 }, zoom: 4 };

describe('followTouches', () => {
  it('moves the map with one finger', () => {
    expect(followTouches(AT_REST, [touch('1', 10, 10)], [touch('1', 40, -10)])).toEqual({ x: 30, y: -20, scale: 1 });
  });

  it('keeps the point between two fingers in place while they spread', () => {
    const before = [touch('1', 90, 50), touch('2', 110, 50)];
    const after = [touch('1', 80, 50), touch('2', 120, 50)];

    const { x, y, scale } = followTouches(AT_REST, before, after);

    expect(scale).toBe(2);
    expect([100 * scale + x, 50 * scale + y]).toEqual([100, 50]);
  });

  it('does not jump when a finger is added, lifted or replaced', () => {
    const moved = { x: 5, y: 6, scale: 1 };
    expect(followTouches(moved, [touch('1', 0, 0)], [touch('1', 0, 0), touch('2', 90, 90)])).toBe(moved);
    expect(followTouches(moved, [touch('1', 0, 0)], [touch('2', 90, 90)])).toBe(moved);
    expect(followTouches(moved, [touch('1', 0, 0)], [])).toBe(moved);
  });

  it('ignores a pinch that starts from two fingers on one point', () => {
    const together = [touch('1', 5, 5), touch('2', 5, 5)];
    expect(followTouches(AT_REST, together, [touch('1', 0, 5), touch('2', 10, 5)]).scale).toBe(1);
  });
});

describe('settleCamera', () => {
  it('moves the center against the drag', () => {
    const { center } = settleCamera(camera, { x: 100, y: 50, scale: 1 }, view);
    const { x, y } = project(center, 4);
    expect(x).toBeCloseTo(2048 - 100);
    expect(y).toBeCloseTo(2048 - 50);
  });

  it('stays on the same place after a pinch around the middle of the view', () => {
    const pinch = followTouches(
      AT_REST,
      [touch('1', 190, 150), touch('2', 210, 150)],
      [touch('1', 180, 150), touch('2', 220, 150)],
    );

    const settled = settleCamera(camera, pinch, view);

    expect(settled.zoom).toBe(5);
    expect(settled.center.latitude).toBeCloseTo(0);
    expect(settled.center.longitude).toBeCloseTo(0);
  });

  it('moves toward the fingers after a pinch away from the middle', () => {
    const pinch = followTouches(
      AT_REST,
      [touch('1', 290, 150), touch('2', 310, 150)],
      [touch('1', 280, 150), touch('2', 320, 150)],
    );

    expect(project(settleCamera(camera, pinch, view).center, 4).x).toBeCloseTo(2048 + 50);
  });

  it('rounds a pinch to whole zoom levels', () => {
    expect(settleCamera(camera, { x: 0, y: 0, scale: 1.9 }, view).zoom).toBe(5);
    expect(settleCamera(camera, { x: 0, y: 0, scale: 1.2 }, view).zoom).toBe(4);
    expect(settleCamera(camera, { x: 0, y: 0, scale: 0.001 }, view).zoom).toBe(2);
  });
});
