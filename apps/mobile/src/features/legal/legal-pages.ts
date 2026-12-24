import { legalTexts } from '@zenith/core';

export type LegalPageId = 'notices' | 'privacy' | 'sources';

export const legalPageIds: readonly LegalPageId[] = ['notices', 'privacy', 'sources'];

export const legalPageTitles: Record<LegalPageId, string> = {
  notices: legalTexts.en.legalNotice.title,
  privacy: legalTexts.en.privacy.title,
  sources: legalTexts.en.sources.title,
};

export const legalPageLinks: Record<LegalPageId, string> = {
  notices: 'Legal notices',
  privacy: 'Privacy',
  sources: 'Sources',
};
