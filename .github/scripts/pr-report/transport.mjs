import { execFile } from 'node:child_process';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const API = 'https://api.github.com';
const UPLOADS = 'https://uploads.github.com';

async function checked(response, label) {
  if (!response.ok) throw new Error(`${label}: ${response.status} ${await response.text()}`);
  return response;
}

const execFileAsync = promisify(execFile);

async function readPngs(dir) {
  const files = (await readdir(dir)).filter((file) => file.endsWith('.png'));
  return Promise.all(files.map(async (file) => ({ file, bytes: await readFile(join(dir, file)) })));
}

export function createTransport(token, fetchImpl = fetch, runImpl = execFileAsync) {
  const headers = { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' };

  return {
    async download(repo, artifactId) {
      const url = `${API}/repos/${repo}/actions/artifacts/${artifactId}/zip`;
      const response = await checked(await fetchImpl(url, { headers }), `GET ${url}`);
      return Buffer.from(await response.arrayBuffer());
    },
    async upload(repo, releaseId, name, bytes) {
      const url = `${UPLOADS}/repos/${repo}/releases/${releaseId}/assets?name=${encodeURIComponent(name)}`;
      const response = await fetchImpl(url, {
        method: 'POST',
        headers: { ...headers, 'content-type': 'image/png' },
        body: bytes,
      });
      return (await checked(response, `POST ${url}`)).json();
    },
    async downloadArchive(repo, runId, name) {
      const dir = await mkdtemp(join(tmpdir(), 'pr-report-'));
      try {
        await runImpl('gh', ['run', 'download', String(runId), '-R', repo, '-n', name, '-D', dir], {
          env: { ...process.env, GH_TOKEN: token },
        });
        return await readPngs(dir);
      } finally {
        await rm(dir, { recursive: true, force: true });
      }
    },
  };
}
