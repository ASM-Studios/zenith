import { GridLayer, map as createMap } from 'leaflet';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { stubMapBrowser } from './map-test-doubles.ts';
import { createSwappedLayer } from './swapped-layer.ts';

beforeEach(stubMapBrowser);
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const outOfView = () =>
  new GridLayer({
    bounds: [
      [-10, -10],
      [10, 10],
    ],
  });

function setup() {
  const map = createMap(document.createElement('div'), { center: [36, 140], zoom: 5, fadeAnimation: false });
  const onBusy = vi.fn<(busy: boolean) => void>();
  return { map, onBusy, swapped: createSwappedLayer(map, { onHealth: () => undefined, onBusy }) };
}

test('a layer without any tile in view replaces the previous one at once', () => {
  const { map, onBusy, swapped } = setup();
  const first = outOfView();
  swapped.show(first);
  swapped.show(outOfView());
  expect(map.hasLayer(first)).toBe(false);
  expect(onBusy).toHaveBeenLastCalledWith(false);
});

test('a layer still loading leaves the previous one on the map, and is dropped when another replaces it', () => {
  const { map, swapped } = setup();
  const [first, second, third] = [new GridLayer(), new GridLayer(), new GridLayer()];
  swapped.show(first);
  first.fire('load');
  swapped.show(second);
  swapped.show(third);
  expect([first, second, third].map((layer) => map.hasLayer(layer))).toEqual([true, false, true]);
});
