import { describe, expect, it } from 'vitest';
import { jobState, overallState, renderReport, reportMarker } from './render.mjs';

const job = (name, status, conclusion) => ({ name, status, conclusion, html_url: `https://example.test/${name}` });
const shot = (name, imageUrl) => ({ name, link: `https://example.test/link/${name}`, imageUrl });
const render = (workflows) => renderReport({ sha: 'abcdef1234567', workflows });

describe('jobState', () => {
  it('reports a job that is not completed as running', () => {
    expect(jobState(job('a', 'in_progress', null))).toBe('running');
    expect(jobState(job('a', 'queued', null))).toBe('running');
  });

  it('maps each conclusion to its state', () => {
    expect(jobState(job('a', 'completed', 'success'))).toBe('passed');
    expect(jobState(job('a', 'completed', 'skipped'))).toBe('skipped');
    expect(jobState(job('a', 'completed', 'cancelled'))).toBe('cancelled');
    expect(jobState(job('a', 'completed', 'failure'))).toBe('failed');
    expect(jobState(job('a', 'completed', 'timed_out'))).toBe('failed');
  });
});

describe('overallState', () => {
  it('lets a failure win over a running job', () => {
    expect(overallState(['passed', 'running', 'failed'])).toBe('failed');
  });

  it('reports running while a job is still running and nothing failed', () => {
    expect(overallState(['passed', 'running'])).toBe('running');
  });

  it('counts skipped jobs as passed', () => {
    expect(overallState(['passed', 'skipped'])).toBe('passed');
  });
});

describe('renderReport', () => {
  it('starts with the marker used to find the previous comment', () => {
    expect(render([]).startsWith(reportMarker)).toBe(true);
  });

  it('shows the short commit and the overall status', () => {
    const report = render([{ name: 'CI', runId: 1, jobs: [job('Build', 'completed', 'failure')], screenshots: [] }]);
    expect(report).toContain('## CI report ❌ failed');
    expect(report).toContain('`abcdef1`');
  });

  it('lists each job with its status and link', () => {
    const report = render([{ name: 'CI', runId: 1, jobs: [job('Build', 'completed', 'success')], screenshots: [] }]);
    expect(report).toContain('| [Build](https://example.test/Build) | ✅ passed |');
  });

  it('groups the screenshots by platform, web desktop first and iOS last', () => {
    const report = render([
      {
        name: 'Dev environment',
        runId: 7,
        jobs: [],
        screenshots: [shot('ios-home.png'), shot('android-ubuntu-home.png')],
      },
      {
        name: 'Web screenshots',
        runId: 9,
        jobs: [],
        screenshots: [shot('web-phone-home.png'), shot('web-desktop-home.png')],
      },
    ]);
    const order = ['**Web desktop**', '**Web phone**', '**Android**', '**iOS**'].map((label) => report.indexOf(label));
    expect(order.every((position) => position > 0)).toBe(true);
    expect(order).toEqual(order.toSorted((a, b) => a - b));
    expect(report).toContain('<a href="https://example.test/link/android-ubuntu-home.png">');
  });

  it('embeds the screenshot image when it has a public url', () => {
    const shots = [shot('web-desktop-home.png', 'https://assets.test/home.png'), shot('web-desktop-legal.png')];
    const report = render([{ name: 'Web screenshots', runId: 9, jobs: [], screenshots: shots }]);
    expect(report).toContain('<img src="https://assets.test/home.png" alt="web-desktop-home.png" width="220">');
    expect(report.match(/<img /g)).toHaveLength(1);
  });

  it('wraps the screenshots of a platform four to a row in one table', () => {
    const shots = ['a', 'b', 'c', 'd', 'e'].map((screen) => shot(`web-desktop-${screen}.png`));
    const report = render([{ name: 'Web screenshots', runId: 9, jobs: [], screenshots: shots }]);
    expect(report.match(/<table>/g)).toHaveLength(1);
    expect(report.match(/<tr>/g)).toHaveLength(2);
    expect(report.match(/<td /g)).toHaveLength(5);
  });

  it('leaves out the screenshots section when there is none', () => {
    expect(render([{ name: 'CI', runId: 1, jobs: [], screenshots: [] }])).not.toContain('Screenshots');
  });

  it('ignores a screenshot whose name is not a screenshot name', () => {
    const odd = shot('web-desktop-x](https://evil.test).png');
    const report = render([{ name: 'CI', runId: 1, jobs: [], screenshots: [odd] }]);
    expect(report).not.toContain('evil.test');
  });

  it('strips markdown from a job name so it cannot break the table', () => {
    const odd = { ...job('x', 'completed', 'success'), name: 'a | b [x](y)' };
    const report = render([{ name: 'CI', runId: 1, jobs: [odd], screenshots: [] }]);
    const row = report.split('\n').find((line) => line.includes('example.test'));
    expect(row.split('|')).toHaveLength(4);
    expect(row).toContain('[a   b  x  y](https://example.test/x)');
  });
});
