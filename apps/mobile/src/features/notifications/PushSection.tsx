import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import { TextButton } from '../../components/TextButton.tsx';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { usePush } from './PushProvider.tsx';
import { pushText, type PushAction } from './push-text.ts';

export function PushSection() {
  const theme = useTheme();
  const { status, act } = usePush();
  const [busy, setBusy] = useState(false);
  const { message, action, alternative } = pushText(status);

  async function run(kind: PushAction) {
    setBusy(true);
    await act(kind);
    setBusy(false);
  }

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={[styles.title, { color: theme.text }]}>
        This device
      </Text>
      <Text accessibilityLiveRegion="polite" style={{ color: theme.text }}>
        {message}
      </Text>
      {action === undefined ? null : (
        <PrimaryButton
          disabled={busy}
          label={busy ? 'Please wait' : action.label}
          onPress={() => void run(action.kind)}
        />
      )}
      {alternative === undefined ? null : (
        <TextButton disabled={busy} label={alternative.label} onPress={() => void run(alternative.kind)} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
});
