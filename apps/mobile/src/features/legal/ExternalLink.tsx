import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';

export function ExternalLink({ label, url }: { label: string; url: string }) {
  const theme = useTheme();
  const [failed, setFailed] = useState(false);
  return (
    <>
      <Pressable
        accessibilityRole="link"
        onPress={() => {
          setFailed(false);
          Linking.openURL(url).catch(() => setFailed(true));
        }}
        style={styles.target}
      >
        <Text style={[styles.label, { color: theme.accent }]}>{label}</Text>
      </Pressable>
      {failed ? (
        <Text accessibilityRole="alert" style={{ color: theme.text }}>
          {`Could not open ${url}`}
        </Text>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  label: { textDecorationLine: 'underline' },
});
