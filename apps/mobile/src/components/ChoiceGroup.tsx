import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider.tsx';

export type Choice<T extends string> = { value: T; label: string };

type ChoiceGroupProps<T extends string> = {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function ChoiceGroup<T extends string>({ label, choices, value, onChange }: ChoiceGroupProps<T>) {
  const theme = useTheme();
  return (
    <View accessibilityLabel={label} accessibilityRole="radiogroup" style={styles.group}>
      <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
      {choices.map((choice) => {
        const checked = choice.value === value;
        return (
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            key={choice.value}
            onPress={() => onChange(choice.value)}
            style={[
              styles.choice,
              { backgroundColor: theme.surface, borderColor: checked ? theme.accent : theme.border },
            ]}
          >
            <View
              style={[styles.dot, { borderColor: theme.accent, backgroundColor: checked ? theme.accent : undefined }]}
            />
            <Text style={[styles.text, { color: theme.text }]}>{choice.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  label: { fontSize: 14, fontWeight: '600' },
  choice: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2 },
  text: { flex: 1, fontSize: 16 },
});
