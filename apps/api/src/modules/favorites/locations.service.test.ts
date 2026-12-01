import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as repository from './locations.repository.ts';
import { saveLocations } from './locations.service.ts';

vi.mock('./locations.repository.ts', () => ({ upsertLocations: vi.fn<typeof repository.upsertLocations>() }));

const upsertLocations = vi.mocked(repository.upsertLocations);

beforeEach(() => {
  upsertLocations.mockReset();
  upsertLocations.mockResolvedValue([]);
});

describe('saveLocations', () => {
  it('keeps only the last input for each coordinate pair before saving', async () => {
    await saveLocations('user-1', [
      { name: 'First', latitude: 48.85, longitude: 2.35 },
      { name: 'Other', latitude: 59.33, longitude: 18.07 },
      { name: 'Renamed', latitude: 48.85, longitude: 2.35 },
    ]);

    expect(upsertLocations).toHaveBeenCalledWith('user-1', [
      { name: 'Renamed', latitude: 48.85, longitude: 2.35 },
      { name: 'Other', latitude: 59.33, longitude: 18.07 },
    ]);
  });

  it('returns the locations listed after the save', async () => {
    const listed = [{ id: 'a', name: 'Paris', latitude: 48.85, longitude: 2.35 }];
    upsertLocations.mockResolvedValue(listed);

    await expect(saveLocations('user-1', [{ name: 'Paris', latitude: 48.85, longitude: 2.35 }])).resolves.toEqual(
      listed,
    );
  });
});
