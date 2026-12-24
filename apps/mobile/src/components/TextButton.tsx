import { Pressable, StyleSheet, Text } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';

type TextButtonProps = { label: string; accessibilityLabel?: string; onPress: () => void; disabled?: boolean };

export function TextButton({ label, accessibilityLabel = label, onPress, disabled = false }: TextButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, disabled && styles.disabled]}
    >
      <Text style={[styles.label, { color: theme.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 48, minWidth: 48, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.6 },
  label: { fontSize: 16 },
});
