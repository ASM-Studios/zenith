import { PLATFORMS, platformOf } from './names.mjs';

export const reportMarker = '<!-- zenith-ci-report -->';

const ICONS = { passed: '✅', failed: '❌', cancelled: '⚪', skipped: '⏭️', running: '⏳' };

const plain = (value) => value.replace(/[|\r\n[\]()<>`*_]/g, ' ').trim();

export function jobState(job) {
  if (job.status !== 'completed') return 'running';
  if (job.conclusion === 'success') return 'passed';
  if (job.conclusion === 'skipped') return 'skipped';
  if (job.conclusion === 'cancelled') return 'cancelled';
  return 'failed';
}

export function overallState(states) {
  for (const state of ['failed', 'running', 'cancelled']) {
    if (states.includes(state)) return state;
  }
  return 'passed';
}

function jobsTable(workflow) {
  const rows = workflow.jobs.map((job) => {
    const state = jobState(job);
    return `| [${plain(job.name)}](${job.html_url}) | ${ICONS[state]} ${state} |`;
  });
  return [`### ${plain(workflow.name)}`, '', '| Job | Status |', '| --- | --- |', ...rows].join('\n');
}

const IMAGE_WIDTH = 220;
const PER_ROW = 4;

function screenshotCell(shot) {
  const link = `<a href="${shot.link}">${shot.name}</a>`;
  if (shot.imageUrl === undefined) return link;
  const image = `<img src="${shot.imageUrl}" alt="${shot.name}" width="${IMAGE_WIDTH}">`;
  return `<a href="${shot.link}">${image}</a><br>${link}`;
}

function screenshotTable(shots) {
  const cells = shots
    .toSorted((a, b) => a.name.localeCompare(b.name))
    .map((shot) => `<td align="center">${screenshotCell(shot)}</td>`);
  const rows = [];
  for (let start = 0; start < cells.length; start += PER_ROW) {
    rows.push(`<tr>${cells.slice(start, start + PER_ROW).join('')}</tr>`);
  }
  return `<table>${rows.join('')}</table>`;
}

function screenshotLinks(workflows) {
  const byPlatform = Map.groupBy(
    workflows.flatMap((workflow) => workflow.screenshots ?? []).filter((shot) => platformOf(shot.name) !== undefined),
    (shot) => platformOf(shot.name),
  );
  return Object.entries(PLATFORMS)
    .filter(([platform]) => byPlatform.has(platform))
    .map(([platform, label]) => `**${label}**\n\n${screenshotTable(byPlatform.get(platform))}`);
}

export function renderReport({ sha, workflows }) {
  const states = workflows.flatMap((workflow) => workflow.jobs.map(jobState));
  const overall = overallState(states);
  const sections = [
    `${reportMarker}\n## CI report ${ICONS[overall]} ${overall}\n\nCommit \`${sha.slice(0, 7)}\``,
    ...workflows.map(jobsTable),
  ];
  const screenshots = screenshotLinks(workflows);
  if (screenshots.length > 0) sections.push(['### Screenshots', ...screenshots].join('\n\n'));
  return `${sections.join('\n\n')}\n`;
}
