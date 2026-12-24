import { describe, expect, it } from 'vitest';
import { indicatorSummary } from '../features/space/indicator-content.ts';
import { loadIndicator } from '../features/space/indicator-feed.ts';
import { spacePanels } from '../features/space/space-feeds.ts';
import { samplePlace } from '../screenshots/sample-state.ts';
import { sampleReading } from './sample-api.ts';

const api = {
  get: async <T>(path: string, parse: (data: unknown) => T) => parse(sampleReading(path.replace(/\?.*$/, ''))),
};

describe('sample API of the mobile screenshots', () => {
  it.each(spacePanels)('fills the $id panel of the space weather screen', async (panel) => {
    const reading = await panel.load(api);
    expect(reading.data.lines.length).toBeGreaterThan(0);
  });

  it('shows a usable night on the hourly aurora chart', async () => {
    const { data } = await loadIndicator(api, samplePlace);
    expect(data).toHaveLength(48);
    expect(indicatorSummary(data)).toContain('90 % of the sky usable');
  });

  it('has no answer for a path without a sample', () => {
    expect(sampleReading('/api/unknown')).toBeUndefined();
  });
});
