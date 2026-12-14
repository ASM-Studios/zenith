import { createStubWeatherProvider } from '@zenith/core/testing';
import { describe, expect, it } from 'vitest';
import { createWeatherRegistry } from './registry.ts';

const paris = { latitude: 48.85, longitude: 2.35 };
const tokyo = { latitude: 35.68, longitude: 139.69 };
const france = { kind: 'regions' as const, regions: [{ south: 41.3, west: -5.2, north: 51.1, east: 9.6 }] };

const global = createStubWeatherProvider({ id: 'global' });
const french = createStubWeatherProvider({ id: 'french', coverage: france });
const currentOnly = createStubWeatherProvider({ id: 'current-only', dataTypes: ['current'] });

function candidateIds(
  registry: ReturnType<typeof createWeatherRegistry>,
  ...query: Parameters<typeof registry.candidates>
) {
  return registry.candidates(...query).map(({ id }) => id);
}

describe('createWeatherRegistry', () => {
  it('lists the registered providers offering the data type, in registration order', () => {
    const registry = createWeatherRegistry([currentOnly, global]);
    expect(candidateIds(registry, 'current', paris, [])).toEqual(['current-only', 'global']);
    expect(candidateIds(registry, 'pollen', paris, [])).toEqual(['global']);
  });

  it('skips a provider whose coverage excludes the location', () => {
    const registry = createWeatherRegistry([french, global]);
    expect(candidateIds(registry, 'current', paris, [])).toEqual(['french', 'global']);
    expect(candidateIds(registry, 'current', tokyo, [])).toEqual(['global']);
  });

  it('puts preferred providers first, in preference order, without repeating them', () => {
    const registry = createWeatherRegistry([global, french, currentOnly]);
    expect(candidateIds(registry, 'current', paris, ['current-only', 'french'])).toEqual([
      'current-only',
      'french',
      'global',
    ]);
  });

  it('ignores unknown and unfit preferences', () => {
    const registry = createWeatherRegistry([global, french, currentOnly]);
    expect(candidateIds(registry, 'daily', paris, ['current-only', 'french'])).toEqual(['french', 'global']);
    expect(candidateIds(registry, 'current', tokyo, ['unknown', 'french'])).toEqual(['global', 'current-only']);
  });

  it('lists nothing when no provider offers the data type at the location', () => {
    expect(createWeatherRegistry([french]).candidates('current', tokyo, [])).toEqual([]);
    expect(createWeatherRegistry([]).candidates('current', paris, [])).toEqual([]);
  });

  it('refuses two providers with the same id', () => {
    expect(() => createWeatherRegistry([global, createStubWeatherProvider({ id: 'global' })])).toThrow(
      'weather provider "global" is registered twice',
    );
  });
});
