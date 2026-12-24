import { expect, test } from 'vitest';
import { stubResponse } from '../../web/scripts/stub-response.ts';
import { createApiClient } from '../src/api/client.ts';
import { spacePanels } from '../src/features/space/space-feeds.ts';

const api = createApiClient({
  getBaseUrl: () => '',
  fetch: async (path) => Response.json(stubResponse(path, 'GET', 'guest')),
});

test.each(spacePanels)('the shared stub answers the $id panel of the Space tab', async (panel) => {
  const reading = await panel.load(api);
  expect(reading.status).toBe('fresh');
  expect(reading.data.lines.length).toBeGreaterThan(0);
});

test('the shared stub gives the Kp value that the tabs flow waits for', async () => {
  const kp = await spacePanels.find((panel) => panel.id === 'kp')?.load(api);
  expect(kp?.data.lines[0]).toBe('Kp 4.3: active');
});
