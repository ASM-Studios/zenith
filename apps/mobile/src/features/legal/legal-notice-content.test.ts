import { describe, expect, it } from 'vitest';
import { legalSections } from './legal-notice-content.ts';

const factsOf = (identity: Parameters<typeof legalSections>[0]) =>
  legalSections(identity).flatMap((section) => section.facts);

describe('legalSections', () => {
  it('says every value is not provided when the instance configured nothing', () => {
    const values = factsOf({}).map((entry) => entry.value);

    expect(values).toHaveLength(7);
    expect(new Set(values)).toEqual(new Set(['Not provided by this instance']));
  });

  it('shows the configured values and links the contact email', () => {
    const facts = factsOf({ publisherName: 'Star Club', contactEmail: 'legal@star.club' });

    expect(facts).toContainEqual({ label: 'Name', value: 'Star Club' });
    expect(facts).toContainEqual({ label: 'Email', value: 'legal@star.club', link: 'mailto:legal@star.club' });
  });
});
