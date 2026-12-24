import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../../auth/SessionProvider.tsx';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { Screen } from '../../components/Screen.tsx';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { useServer } from '../../settings/ServerProvider.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';

const signedOutCaption = 'You use Zenith without an account. Your favorites stay on this device.';

export function AccountScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { state, signOut } = useSession();
  const { serverUrl } = useServer();
  const theme = useTheme();

  const sharedEntries = (
    <>
      <PrimaryButton label="Notifications" onPress={() => navigation.navigate('Notifications')} />
      <PrimaryButton label="Server" onPress={() => navigation.navigate('ServerSettings')} />
      <Text style={[styles.server, { color: theme.mutedText }]}>Server: {serverUrl}</Text>
    </>
  );
  if (state.status === 'loading') {
    return (
      <Screen title="Account" caption="Checking your account">
        <View style={styles.actions}>{sharedEntries}</View>
      </Screen>
    );
  }
  if (state.status === 'signedIn') {
    return (
      <Screen title="Account" caption={`${state.user.name}, ${state.user.email}`}>
        <View style={styles.actions}>
          <PrimaryButton label="Sign out" onPress={() => void signOut()} />
          {sharedEntries}
        </View>
      </Screen>
    );
  }
  return (
    <Screen title="Account" caption={signedOutCaption}>
      <View style={styles.actions}>
        <PrimaryButton label="Sign in" onPress={() => navigation.navigate('SignIn')} />
        <PrimaryButton label="Create an account" onPress={() => navigation.navigate('SignUp')} />
        {sharedEntries}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { marginTop: 24, alignSelf: 'stretch', paddingHorizontal: 24, gap: 12 },
  server: { textAlign: 'center' },
});
