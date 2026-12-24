import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSession } from '../../auth/SessionProvider.tsx';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { PushSection } from './PushSection.tsx';
import { RulesSection } from './RulesSection.tsx';

export function NotificationsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Notifications'>) {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { state } = useSession();
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={[styles.content, { paddingBottom: 24 + bottom }]}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: theme.background }}
    >
      {state.status === 'loading' ? <Text style={{ color: theme.mutedText }}>Checking your account</Text> : null}
      {state.status === 'signedOut' ? (
        <>
          <Text style={{ color: theme.text }}>
            Sign in to receive notifications and to edit your rules. They are kept with your account.
          </Text>
          <PrimaryButton label="Sign in" onPress={() => navigation.navigate('SignIn')} />
        </>
      ) : null}
      {state.status === 'signedIn' ? (
        <>
          <PushSection key={`push-${state.user.id}`} />
          <RulesSection key={`rules-${state.user.id}`} />
        </>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({ content: { padding: 16, gap: 24 } });
