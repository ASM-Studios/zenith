import { existsSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join } from 'node:path';

const artifactUrl = (repo, runId, id) => `https://github.com/${repo}/actions/runs/${runId}/artifacts/${id}`;

async function screenshotFiles(dir) {
  if (!existsSync(dir)) return [];
  return (await readdir(dir)).filter((file) => file.endsWith('.png')).toSorted();
}

export async function uploadScreenshots(client, dir, { repo, runId }) {
  const files = await screenshotFiles(dir);
  const ids = await Promise.all(
    files.map(async (file) => (await client.uploadArtifact(file, [join(dir, file)], dir, { skipArchive: true })).id),
  );
  return files.map((file, index) => `- [${file}](${artifactUrl(repo, runId, ids[index])})`);
}
