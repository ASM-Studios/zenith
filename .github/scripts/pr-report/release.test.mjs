import { describe, expect, it } from 'vitest';
import { publishScreenshots } from './release.mjs';

const release = { id: 9 };

function fakeClient({ assets = [], missingRelease = false } = {}) {
  const calls = [];
  return {
    calls,
    rest: async (method, path) => {
      calls.push([method, path]);
      if (path.includes('/releases/tags/')) {
        if (missingRelease && calls.filter(([, p]) => p.includes('/tags/')).length === 1) throw new Error('404');
        return release;
      }
      if (method === 'POST') return release;
      if (method === 'GET') return path.endsWith('page=1') ? assets : [];
      return undefined;
    },
  };
}

function fakeTransport({ failing = [] } = {}) {
  const uploads = [];
  return {
    uploads,
    upload: async (repo, releaseId, name) => {
      if (failing.some((part) => name.includes(part))) throw new Error('upload failed');
      uploads.push(name);
      return { browser_download_url: `https://assets.test/${name}` };
    },
  };
}

const shot = (artifactId, name) => ({
  name,
  artifactId,
  artifactUrl: `https://example.test/artifacts/${artifactId}`,
  load: async () => Buffer.from(name),
});
const workflow = (shots) => ({ name: 'CI', runId: 1, jobs: [], artifacts: [], shots });
const workflows = [workflow([shot(5, 'web-desktop-home.png')])];
const publish = (client, transport, input = workflows) =>
  publishScreenshots({ client, transport, repo: 'o/r', pr: 4, sha: 'abcdef1234567', workflows: input });

describe('publishScreenshots', () => {
  it('uploads each screenshot and hands back its public url', async () => {
    const transport = fakeTransport();
    const [published] = await publish(fakeClient(), transport);
    expect(transport.uploads).toEqual(['pr-4-abcdef1-5-web-desktop-home.png']);
    expect(published.screenshots[0]).toEqual({
      name: 'web-desktop-home.png',
      link: 'https://assets.test/pr-4-abcdef1-5-web-desktop-home.png',
      imageUrl: 'https://assets.test/pr-4-abcdef1-5-web-desktop-home.png',
    });
  });

  it('does not upload a screenshot that is already a release asset', async () => {
    const name = 'pr-4-abcdef1-5-web-desktop-home.png';
    const asset = { id: 1, name, browser_download_url: 'https://assets.test/old' };
    const transport = fakeTransport();
    const [published] = await publish(fakeClient({ assets: [asset] }), transport);
    expect(transport.uploads).toEqual([]);
    expect(published.screenshots[0].imageUrl).toBe('https://assets.test/old');
  });

  it('deletes the assets of earlier commits of the same pull request only', async () => {
    const assets = [
      { id: 1, name: 'pr-4-1111111-3-web-desktop-home.png' },
      { id: 2, name: 'pr-44-1111111-3-web-desktop-home.png' },
    ];
    const client = fakeClient({ assets });
    await publish(client, fakeTransport());
    const deleted = client.calls.filter(([method]) => method === 'DELETE').map(([, path]) => path);
    expect(deleted).toEqual(['/repos/o/r/releases/assets/1']);
  });

  it('deletes the assets of any pull request once they are older than thirty days', async () => {
    const assets = [
      { id: 1, name: 'pr-7-1111111-3-web-desktop-home.png', created_at: '2026-01-01T00:00:00Z' },
      { id: 2, name: 'pr-8-1111111-3-web-desktop-home.png', created_at: '2026-01-20T00:00:00Z' },
    ];
    const client = fakeClient({ assets });
    await publishScreenshots({
      client,
      transport: fakeTransport(),
      repo: 'o/r',
      pr: 4,
      sha: 'abcdef1234567',
      workflows,
      now: Date.parse('2026-02-05T00:00:00Z'),
    });
    const deleted = client.calls.filter(([method]) => method === 'DELETE').map(([, path]) => path);
    expect(deleted).toEqual(['/repos/o/r/releases/assets/1']);
  });

  it('creates the release when it does not exist yet', async () => {
    const client = fakeClient({ missingRelease: true });
    await publish(client, fakeTransport());
    expect(client.calls.some(([method, path]) => method === 'POST' && path === '/repos/o/r/releases')).toBe(true);
  });

  it('keeps going without an image when one upload fails', async () => {
    const input = [workflow([shot(5, 'web-desktop-home.png'), shot(6, 'web-desktop-legal.png')])];
    const [published] = await publish(fakeClient(), fakeTransport({ failing: ['legal'] }), input);
    expect(published.screenshots.map((entry) => entry.imageUrl === undefined)).toEqual([false, true]);
  });

  it('uses the asset a concurrent report uploaded when its own upload is refused', async () => {
    const name = 'pr-4-abcdef1-5-web-desktop-home.png';
    const client = fakeClient();
    let listings = 0;
    const rest = client.rest;
    client.rest = async (method, path) => {
      const isAssetListing = method === 'GET' && path.includes('/assets') && path.endsWith('page=1');
      if (isAssetListing)
        return ++listings === 1 ? [] : [{ id: 1, name, browser_download_url: 'https://assets.test/other' }];
      return rest(method, path);
    };
    const transport = { ...fakeTransport({ failing: ['web-desktop-home'] }) };
    const [published] = await publish(client, transport);
    expect(published.screenshots[0].imageUrl).toBe('https://assets.test/other');
  });

  it('links a screenshot to its image, and to its artifact when the upload fails', async () => {
    const input = [workflow([shot(5, 'web-desktop-home.png'), shot(5, 'web-desktop-legal.png')])];
    const [published] = await publish(fakeClient(), fakeTransport({ failing: ['legal'] }), input);
    expect(published.screenshots.map((entry) => entry.link)).toEqual([
      'https://assets.test/pr-4-abcdef1-5-web-desktop-home.png',
      'https://example.test/artifacts/5',
    ]);
  });

  it('touches nothing when there is no screenshot', async () => {
    const client = fakeClient();
    const [published] = await publish(client, fakeTransport(), [workflow([])]);
    expect(published.screenshots).toEqual([]);
    expect(published).not.toHaveProperty('shots');
    expect(client.calls).toEqual([]);
  });
});
