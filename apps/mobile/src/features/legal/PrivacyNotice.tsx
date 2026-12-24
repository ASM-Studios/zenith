import { Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { LegalHeading } from './LegalHeading.tsx';
import { privacySections } from './privacy-content.ts';

export function PrivacyNotice() {
  const theme = useTheme();
  return (
    <>
      {privacySections().map((section) => (
        <View key={section.title}>
          <LegalHeading title={section.title} />
          {section.paragraphs.map((paragraph) => (
            <Text key={paragraph} style={{ color: theme.text }}>
              {paragraph}
            </Text>
          ))}
        </View>
      ))}
    </>
  );
}
