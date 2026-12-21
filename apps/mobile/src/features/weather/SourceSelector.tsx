import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { textStyle } from '../../theme/typography.ts';
import type { SourceChoice } from './source-choices.ts';

type SourceSelectorProps = {
  label: string;
  choices: readonly SourceChoice[];
  value: string | null;
  onChange: (id: string | null) => void;
};

export function SourceSelector({ label, choices, value, onChange }: SourceSelectorProps) {
  const theme = useTheme();
  const options = [{ id: null, name: 'Automatic' }, ...choices];
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.row}>
      {options.map((option) => {
        const checked = option.id === value;
        return (
          <Pressable
            key={option.id ?? 'automatic'}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => onChange(option.id)}
            style={[
              styles.chip,
              {
                borderColor: checked ? theme.inverse : theme.border,
                backgroundColor: checked ? theme.inverse : theme.surface,
              },
            ]}
          >
            <Text style={[styles.name, { color: checked ? theme.onInverse : theme.text }]}>{option.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { height: 32, borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, justifyContent: 'center' },
  name: textStyle(13, 500),
});
