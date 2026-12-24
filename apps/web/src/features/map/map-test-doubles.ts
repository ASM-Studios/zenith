import { fireEvent, waitFor } from '@testing-library/react';
import { map as createMap, type GridLayer, type LatLngTuple } from 'leaflet';
import { expect, vi } from 'vitest';
import { json, stubApi, type Reply } from '../../test/stub-api.ts';

export const mapPath = '/en/map?lat=65&lon=20&name=Lule%C3%A5';

export function stubMapApi(replies: Record<string, Reply> = {}) {
  return stubApi({ '/api/auth/get-session': json(200, null), ...replies });
}

export function stubMapBrowser() {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(400);
}

export function tilesFrom(source: string): HTMLImageElement[] {
  return [...document.querySelectorAll('img')].filter((image) => image.src.includes(source));
}

export function findTilesFrom(source: string): Promise<HTMLImageElement[]> {
  return waitFor(() => {
    const tiles = tilesFrom(source);
    expect(tiles).not.toEqual([]);
    return tiles;
  });
}

export function settleTiles(source: string, outcome: 'load' | 'error'): void {
  for (const tile of tilesFrom(source)) {
    fireEvent[outcome](tile);
  }
}

export function tileSourcesOf(layer: GridLayer, center: LatLngTuple, zoom: number): string[] {
  const container = document.createElement('div');
  createMap(container, { center, zoom, fadeAnimation: false, zoomAnimation: false }).addLayer(layer);
  return [...container.querySelectorAll('img')].map((image) => image.src);
}
