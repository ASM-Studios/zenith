import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { legalPageIds, legalPageLinks } from './legal-pages.ts';

export function LegalLinks() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const theme = useTheme();
  return (
    <View style={styles.links}>
      {legalPageIds.map((page) => (
        <Pressable
          key={page}
          accessibilityRole="link"
          onPress={() => navigation.navigate('Legal', { page })}
          style={styles.target}
        >
          <Text style={[styles.label, { color: theme.accent }]}>{legalPageLinks[page]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 20 },
  target: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'center' },
  label: { textDecorationLine: 'underline' },
});
