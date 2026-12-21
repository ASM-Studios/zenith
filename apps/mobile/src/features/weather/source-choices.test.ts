import { describe, expect, it } from 'vitest';
import { bundledSourceChoices, loadSourceChoices } from './source-choices.ts';

const paris = { latitude: 48.85, longitude: 2.35 };

describe('source choices', () => {
  it('lists the bundled providers when the sources call fails', async () => {
    const choices = await loadSourceChoices(
      async () => {
        throw new Error('api down');
      },
      'hourly',
      paris,
    );

    expect(choices).toEqual(bundledSourceChoices('hourly', paris));
    expect(choices.map((choice) => choice.id)).toContain('open-meteo');
  });

  it('lists what the API offers when it answers', async () => {
    const offered = [{ id: 'met-norway', name: 'MET Norway' }];

    await expect(loadSourceChoices(async () => offered, 'daily', paris)).resolves.toEqual(offered);
  });
});
