import { useRoute, type RouteProp } from '@react-navigation/native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { LegalPageId } from './legal-pages.ts';
import { LegalNotices } from './LegalNotices.tsx';
import { PrivacyNotice } from './PrivacyNotice.tsx';
import { SourcesList } from './SourcesList.tsx';

const pages: Record<LegalPageId, () => ReactNode> = {
  notices: LegalNotices,
  privacy: PrivacyNotice,
  sources: SourcesList,
};

export function LegalScreen() {
  const theme = useTheme();
  const { params } = useRoute<RouteProp<RootStackParamList, 'Legal'>>();
  const Page = pages[params.page];
  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.content}>
      <Page />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 8 },
});
