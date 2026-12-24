import { dataSources, legalTexts, softwareLibraries } from '@zenith/core';
import { Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { ExternalLink } from './ExternalLink.tsx';
import { LegalHeading } from './LegalHeading.tsx';

const text = legalTexts.en.sources;

export function SourcesList() {
  const theme = useTheme();
  return (
    <>
      <Text style={{ color: theme.text }}>{text.intro}</Text>
      {dataSources.map((source) => (
        <View key={source.name}>
          <LegalHeading title={source.name} />
          <Text style={{ color: theme.text }}>{source.attribution}</Text>
          {source.notices?.map((notice) => (
            <Text key={notice} style={{ color: theme.text }}>
              {notice}
            </Text>
          ))}
          <ExternalLink label={`${source.name} website`} url={source.url} />
          {source.licenseUrl ? (
            <ExternalLink label={`${text.license}: ${source.license}`} url={source.licenseUrl} />
          ) : (
            <Text style={{ color: theme.mutedText }}>{`${text.license}: ${source.license}`}</Text>
          )}
        </View>
      ))}
      <LegalHeading title={text.software} />
      {softwareLibraries.map((library) => (
        <ExternalLink
          key={library.name}
          label={`${library.name} (${library.license}): ${library.use}`}
          url={library.url}
        />
      ))}
      <Text style={{ color: theme.mutedText }}>{text.softwareNote}</Text>
    </>
  );
}
