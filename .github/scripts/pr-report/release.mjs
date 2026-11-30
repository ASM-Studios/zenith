import { listAll } from './paginate.mjs';

export const releaseTag = 'ci-screenshots';

async function ensureRelease(client, repo) {
  const existing = `/repos/${repo}/releases/tags/${releaseTag}`;
  try {
    return await client.rest('GET', existing);
  } catch {
    const created = {
      tag_name: releaseTag,
      name: 'CI screenshots',
      body: 'Screenshots embedded in the CI report comments of pull requests. Managed by the PR report job.',
      prerelease: true,
    };
    return client.rest('POST', `/repos/${repo}/releases`, created).catch(() => client.rest('GET', existing));
  }
}

const assetsPath = (repo, release) => `/repos/${repo}/releases/${release.id}/assets`;

async function uploadOrFind({ client, transport, repo, release }, name, shot) {
  try {
    return await transport.upload(repo, release.id, name, await shot.load());
  } catch (error) {
    const found = (await listAll(client, assetsPath(repo, release))).find((asset) => asset.name === name);
    if (found === undefined) throw error;
    return found;
  }
}

async function imageUrlOf(context, shot) {
  const name = `${context.prefix}${shot.artifactId}-${shot.name}`;
  try {
    const asset = context.known.get(name) ?? (await uploadOrFind(context, name, shot));
    return asset.browser_download_url;
  } catch (error) {
    process.stderr.write(`Could not embed ${shot.name}: ${error.message}\n`);
    return undefined;
  }
}

async function publishOne(context, shot) {
  const imageUrl = await imageUrlOf(context, shot);
  return { name: shot.name, link: imageUrl ?? shot.artifactUrl, imageUrl };
}

const publishAll = (workflows, publish) =>
  Promise.all(
    workflows.map(async ({ shots, ...workflow }) => ({
      ...workflow,
      screenshots: await Promise.all(shots.map(publish)),
    })),
  );

const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;

const isOutdated = (asset, { pr, prefix, now }) =>
  (asset.name.startsWith(`pr-${pr}-`) && !asset.name.startsWith(prefix)) ||
  now - Date.parse(asset.created_at) > RETENTION_MS;

export async function publishScreenshots({ client, transport, repo, pr, sha, workflows, now = Date.now() }) {
  if (workflows.every(({ shots }) => shots.length === 0)) return publishAll(workflows, () => undefined);
  const release = await ensureRelease(client, repo);
  const assets = await listAll(client, assetsPath(repo, release));
  const prefix = `pr-${pr}-${sha.slice(0, 7)}-`;
  const context = { client, transport, repo, release, prefix, known: new Map(assets.map((a) => [a.name, a])) };
  const published = await publishAll(workflows, (shot) => publishOne(context, shot));
  const outdated = assets.filter((asset) => isOutdated(asset, { pr, prefix, now }));
  await Promise.all(outdated.map((asset) => client.rest('DELETE', `/repos/${repo}/releases/assets/${asset.id}`)));
  return published;
}
