import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { uploadScreenshots } from './upload.mjs';

function fakeClient() {
  const calls = [];
  return {
    calls,
    uploadArtifact: async (name, files, root, options) => {
      calls.push({ name, files, root, options });
      return { id: calls.length };
    },
  };
}

const run = { repo: 'o/r', runId: 7 };

describe('uploadScreenshots', () => {
  it('uploads each png as its own unzipped artifact and lists its link', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'shots-'));
    for (const file of ['web-phone-home.png', 'web-desktop-home.png', 'notes.txt']) writeFileSync(join(dir, file), 'x');
    const client = fakeClient();
    const lines = await uploadScreenshots(client, dir, run);
    expect(client.calls.map(({ name, options }) => [name, options.skipArchive])).toEqual([
      ['web-desktop-home.png', true],
      ['web-phone-home.png', true],
    ]);
    expect(client.calls[0].files).toEqual([join(dir, 'web-desktop-home.png')]);
    expect(lines).toEqual([
      '- [web-desktop-home.png](https://github.com/o/r/actions/runs/7/artifacts/1)',
      '- [web-phone-home.png](https://github.com/o/r/actions/runs/7/artifacts/2)',
    ]);
  });

  it('uploads nothing when the capture left no folder', async () => {
    const client = fakeClient();
    expect(await uploadScreenshots(client, join(tmpdir(), 'missing-shots-folder'), run)).toEqual([]);
    expect(client.calls).toEqual([]);
  });
});
