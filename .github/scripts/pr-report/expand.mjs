import { isArchive, isScreenshot } from './names.mjs';

async function archiveFiles(transport, repo, workflow, artifact) {
  try {
    const files = await transport.downloadArchive(repo, workflow.runId, artifact.name);
    return files.filter(({ file }) => isScreenshot(file)).map(({ file, bytes }) => [file, async () => bytes]);
  } catch (error) {
    process.stderr.write(`Could not read ${artifact.name}: ${error.message}\n`);
    return [];
  }
}

async function artifactShots(transport, repo, workflow, artifact) {
  const files = isScreenshot(artifact.name)
    ? [[artifact.name, () => transport.download(repo, artifact.id)]]
    : isArchive(artifact.name)
      ? await archiveFiles(transport, repo, workflow, artifact)
      : [];
  const artifactUrl = `https://github.com/${repo}/actions/runs/${workflow.runId}/artifacts/${artifact.id}`;
  return files.map(([name, load]) => ({ name, artifactId: artifact.id, artifactUrl, load }));
}

export function expandScreenshots(transport, repo, workflows) {
  return Promise.all(
    workflows.map(async (workflow) => {
      const lists = await Promise.all(
        workflow.artifacts.map((artifact) => artifactShots(transport, repo, workflow, artifact)),
      );
      return { ...workflow, shots: lists.flat() };
    }),
  );
}
