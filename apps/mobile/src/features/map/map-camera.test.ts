import { describe, expect, it } from 'vitest';
import { cameraFor, moveCamera, project, screenPosition, unproject, zoomCamera } from './map-camera.ts';

const paris = { latitude: 48.8566, longitude: 2.3522 };
const size = { width: 400, height: 300 };

describe('project', () => {
  it('puts the origin of coordinates in the middle of the world', () => {
    const { x, y } = project({ latitude: 0, longitude: 0 }, 2);
    expect(x).toBe(512);
    expect(y).toBeCloseTo(512);
  });

  it('puts Paris in the tile that OpenStreetMap uses for it', () => {
    const { x, y } = project(paris, 10);
    expect([Math.floor(x / 256), Math.floor(y / 256)]).toEqual([518, 352]);
  });

  it('comes back to the same place through unproject', () => {
    const back = unproject(project(paris, 7), 7);
    expect(back.latitude).toBeCloseTo(paris.latitude, 6);
    expect(back.longitude).toBeCloseTo(paris.longitude, 6);
  });

  it('keeps the poles at the edges of the map', () => {
    expect(project({ latitude: 90, longitude: 0 }, 2).y).toBeCloseTo(0);
    expect(project({ latitude: -90, longitude: 0 }, 2).y).toBeCloseTo(1024);
  });
});

describe('moveCamera', () => {
  it('crosses the date line', () => {
    const moved = moveCamera({ center: { latitude: 0, longitude: 179 }, zoom: 2 }, 10, 0);
    expect(moved.center.longitude).toBeCloseTo(-177.484, 3);
  });

  it('stops at the edge of the map', () => {
    expect(moveCamera({ center: paris, zoom: 2 }, 0, -5000).center.latitude).toBeCloseTo(85.0511, 3);
  });
});

describe('zoomCamera', () => {
  it('stays between the zoom limits of the web map', () => {
    expect(zoomCamera({ center: paris, zoom: 9 }, 3).zoom).toBe(10);
    expect(zoomCamera({ center: paris, zoom: 3 }, -4).zoom).toBe(2);
  });
});

describe('cameraFor', () => {
  it('centers on the place, or on Europe without one', () => {
    expect(cameraFor(paris)).toEqual({ center: paris, zoom: 5 });
    expect(cameraFor(null)).toEqual({ center: { latitude: 48, longitude: 10 }, zoom: 4 });
  });
});

describe('screenPosition', () => {
  it('puts the center of the camera in the middle of the view', () => {
    expect(screenPosition(paris, { center: paris, zoom: 5 }, size)).toEqual({ x: 200, y: 150 });
  });

  it('uses the nearest copy of the world across the date line', () => {
    const camera = { center: { latitude: 0, longitude: 179 }, zoom: 2 };
    expect(screenPosition({ latitude: 0, longitude: -179 }, camera, size).x).toBeCloseTo(205.689, 3);
  });
});
