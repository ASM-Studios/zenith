import { useNavigation } from '@react-navigation/native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSession } from '../auth/SessionProvider.tsx';
import { PrimaryButton } from '../components/PrimaryButton.tsx';
import { TextField } from '../components/TextField.tsx';
import { useTheme } from '../theme/ThemeProvider.tsx';
import { checkInstance } from './instance-check.ts';
import { serverRefusalMessage } from './server-refusal-message.ts';
import { useServer } from './ServerProvider.tsx';
import { switchServer } from './switch-server.ts';

const invalidUrl = 'Enter an address such as https://zenith.example, with no path.';
const saveFailed = 'Could not save the server. Try again.';
const hint =
  'Your account and its favorites live on the server in use. Changing it signs you out and removes synced favorites from this device.';

export function ServerSettingsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const { signOut } = useSession();
  const { serverUrl, defaultUrl, commit } = useServer();
  const [text, setText] = useState(serverUrl);
  const [urlError, setUrlError] = useState<string | undefined>();
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function submit(target: string) {
    if (saving) {
      return;
    }
    setUrlError(undefined);
    setFailure(null);
    setSaving(true);
    try {
      const result = await switchServer({
        text: target,
        current: serverUrl,
        defaultUrl,
        check: checkInstance,
        signOut,
        commit,
      });
      if (result.status === 'invalid') {
        setUrlError(invalidUrl);
        return;
      }
      if (result.status === 'refused') {
        setUrlError(serverRefusalMessage(result.check));
        return;
      }
      navigation.goBack();
    } catch {
      setFailure(saveFailed);
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={{ color: theme.text }}>In use: {serverUrl}</Text>
      <TextField
        autoCapitalize="none"
        keyboardType="url"
        label="Server URL"
        onChangeText={setText}
        value={text}
        error={urlError}
      />
      <Text style={{ color: theme.mutedText }}>{hint}</Text>
      <Text style={{ color: theme.mutedText }}>{`Default: ${defaultUrl}`}</Text>
      {failure === null ? null : (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          {failure}
        </Text>
      )}
      <PrimaryButton label={saving ? 'Checking' : 'Save'} onPress={() => void submit(text)} />
      <PrimaryButton
        label="Use default server"
        onPress={() => {
          setText(defaultUrl);
          void submit(defaultUrl);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16, gap: 12 } });
