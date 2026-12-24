import { describe, expect, it } from 'vitest';
import { legalPageIds, legalPageLinks, legalPageTitles } from './legal-pages.ts';

describe('legal pages', () => {
  it('offers the legal notices, the privacy policy and the sources, each with a title and a link label', () => {
    expect(legalPageIds).toEqual(['notices', 'privacy', 'sources']);
    expect(legalPageIds.map((page) => legalPageTitles[page])).toEqual([
      'Legal notices',
      'Privacy and personal data',
      'Sources and licenses',
    ]);
    expect(legalPageIds.map((page) => legalPageLinks[page])).toEqual(['Legal notices', 'Privacy', 'Sources']);
  });
});
