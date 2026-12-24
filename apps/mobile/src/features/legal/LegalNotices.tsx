import { legalTexts, type LegalIdentity } from '@zenith/core';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { api } from '../../api/api.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { ExternalLink } from './ExternalLink.tsx';
import { legalSections } from './legal-notice-content.ts';
import { LegalHeading } from './LegalHeading.tsx';
import { loadLegalIdentity } from './load-legal-identity.ts';

const text = legalTexts.en.legalNotice;

export function LegalNotices() {
  const theme = useTheme();
  const [identity, setIdentity] = useState<LegalIdentity | 'loading' | 'unavailable'>('loading');

  useEffect(() => {
    let current = true;
    loadLegalIdentity(api)
      .then((loaded) => current && setIdentity(loaded))
      .catch(() => current && setIdentity('unavailable'));
    return () => {
      current = false;
    };
  }, []);

  return (
    <>
      <Text style={{ color: theme.text }}>{text.intro}</Text>
      {identity === 'loading' ? <Text style={{ color: theme.mutedText }}>Loading</Text> : null}
      {identity === 'unavailable' ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          Could not reach your server to read its legal notices.
        </Text>
      ) : null}
      {typeof identity === 'string'
        ? null
        : legalSections(identity).map((section) => (
            <View key={section.title}>
              <LegalHeading title={section.title} />
              {section.facts.map((fact) =>
                fact.link ? (
                  <ExternalLink key={fact.label} label={`${fact.label}: ${fact.value}`} url={fact.link} />
                ) : (
                  <Text key={fact.label} style={{ color: theme.text }}>{`${fact.label}: ${fact.value}`}</Text>
                ),
              )}
            </View>
          ))}
      <LegalHeading title={text.license.title} />
      <Text style={{ color: theme.text }}>{text.license.body}</Text>
    </>
  );
}
