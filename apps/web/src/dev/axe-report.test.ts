import { describe, expect, it } from 'vitest';
import { describeViolations } from './axe-report.ts';

const helpUrl = 'https://example.com/color-contrast';

describe('axe report', () => {
  it('gives one entry per element with its rule, selector, summary and help link', () => {
    const violation = {
      id: 'color-contrast',
      helpUrl,
      nodes: [{ target: ['.first'], failureSummary: 'Low contrast' }, { target: ['iframe', '.second'] }],
    };
    expect(describeViolations([violation])).toEqual([
      `color-contrast on .first\nLow contrast\n${helpUrl}`,
      `color-contrast on iframe .second\n\n${helpUrl}`,
    ]);
  });

  it('is empty when axe found nothing', () => {
    expect(describeViolations([])).toEqual([]);
  });
});
