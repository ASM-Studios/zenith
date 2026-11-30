import { describe, expect, it } from 'vitest';
import { expandScreenshots } from './expand.mjs';

function fakeTransport(files, { failing = false } = {}) {
  const archives = [];
  return {
    archives,
    download: async (repo, id) => Buffer.from(`artifact-${id}`),
    downloadArchive: async (repo, runId, name) => {
      archives.push([runId, name]);
      if (failing) throw new Error('gh failed');
      return files.map((file) => ({ file, bytes: Buffer.from(file) }));
    },
  };
}

const workflow = (artifacts) => ({ name: 'Web screenshots', runId: 3, jobs: [], artifacts });
const expand = (transport, artifacts) => expandScreenshots(transport, 'o/r', [workflow(artifacts)]);

describe('expandScreenshots', () => {
  it('turns a screenshot archive into one shot per screenshot inside', async () => {
    const transport = fakeTransport(['web-desktop-home.png', 'web-phone-home.png']);
    const [{ shots }] = await expand(transport, [{ id: 8, name: 'web-screenshots' }]);
    expect(transport.archives).toEqual([[3, 'web-screenshots']]);
    expect(shots.map((shot) => [shot.name, shot.artifactId])).toEqual([
      ['web-desktop-home.png', 8],
      ['web-phone-home.png', 8],
    ]);
    expect((await shots[1].load()).toString()).toBe('web-phone-home.png');
    expect(shots[0].artifactUrl).toBe('https://github.com/o/r/actions/runs/3/artifacts/8');
  });

  it('drops a file of an archive whose name is not a screenshot name', async () => {
    const transport = fakeTransport(['web-desktop-home.png', 'web-x](https://evil.test).png', 'notes.png']);
    const [{ shots }] = await expand(transport, [{ id: 8, name: 'web-screenshots' }]);
    expect(shots.map((shot) => shot.name)).toEqual(['web-desktop-home.png']);
  });

  it('keeps a single screenshot artifact as one shot loaded on demand', async () => {
    const [{ shots }] = await expand(fakeTransport([]), [{ id: 2, name: 'ios-home.png' }]);
    expect(shots.map((shot) => shot.name)).toEqual(['ios-home.png']);
    expect((await shots[0].load()).toString()).toBe('artifact-2');
  });

  it('ignores artifacts that hold no screenshot', async () => {
    const transport = fakeTransport(['web-desktop-home.png']);
    const [{ shots }] = await expand(transport, [{ id: 1, name: 'coverage' }]);
    expect(shots).toEqual([]);
    expect(transport.archives).toEqual([]);
  });

  it('shows no shot of an archive it cannot download', async () => {
    const transport = fakeTransport([], { failing: true });
    const [{ shots }] = await expand(transport, [{ id: 8, name: 'web-screenshots' }]);
    expect(shots).toEqual([]);
  });
});
