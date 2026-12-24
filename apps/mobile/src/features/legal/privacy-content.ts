import { legalTexts } from '@zenith/core';

export type PrivacySection = { title: string; paragraphs: string[] };

const text = legalTexts.en.privacy;

export function privacySections(): PrivacySection[] {
  const { collected, mobile, sharing, rights } = text;
  return [
    {
      title: collected.title,
      paragraphs: [
        collected.account,
        collected.sessions,
        collected.locations,
        collected.preferences,
        collected.notifications,
        collected.anonymous,
        collected.logs,
      ],
    },
    { title: text.deviceTitle, paragraphs: [mobile.position, mobile.storage, mobile.server] },
    { title: sharing.title, paragraphs: [sharing.providers, sharing.push, sharing.email] },
    { title: text.purpose.title, paragraphs: [text.purpose.body] },
    { title: text.retention.title, paragraphs: [text.retention.body] },
    { title: rights.title, paragraphs: [rights.body, mobile.rights, rights.complaint] },
    { title: text.contact.title, paragraphs: [text.contact.body] },
  ];
}
