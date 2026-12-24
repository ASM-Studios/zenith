import { legalTexts, type LegalIdentity } from '@zenith/core';

export type LegalFact = { label: string; value: string; link?: string };
export type LegalSection = { title: string; facts: LegalFact[] };

const text = legalTexts.en.legalNotice;

function fact(label: string, value: string | undefined, linkTo?: (value: string) => string): LegalFact {
  if (value === undefined) {
    return { label, value: text.missing };
  }
  return linkTo ? { label, value, link: linkTo(value) } : { label, value };
}

export function legalSections(identity: LegalIdentity): LegalSection[] {
  return [
    {
      title: text.publisher.title,
      facts: [
        fact(text.publisher.name, identity.publisherName),
        fact(text.publisher.status, identity.publisherStatus),
        fact(text.publisher.address, identity.publisherAddress),
      ],
    },
    { title: text.director.title, facts: [fact(text.director.name, identity.director)] },
    {
      title: text.contact.title,
      facts: [fact(text.contact.email, identity.contactEmail, (email) => `mailto:${email}`)],
    },
    {
      title: text.host.title,
      facts: [fact(text.host.name, identity.hostName), fact(text.host.address, identity.hostAddress)],
    },
  ];
}
