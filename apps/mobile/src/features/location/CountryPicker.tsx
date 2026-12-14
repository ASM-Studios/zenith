import { countryName, sortedCountries, type Country } from '@zenith/core';
import { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import type { CountryScope } from './selected-country.ts';

const language = 'en';

let englishCountries: Country[] | undefined;

function countriesInOrder(): Country[] {
  englishCountries ??= sortedCountries(language);
  return englishCountries;
}

const allCountriesLabel = 'All countries';

type CountryPickerProps = { value: CountryScope; onChange: (scope: CountryScope) => void };

export function CountryPicker({ value, onChange }: CountryPickerProps) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const needle = filter.trim().toLowerCase();
  const shown = useMemo(
    () => (open ? countriesInOrder().filter((country) => country.names[language].toLowerCase().includes(needle)) : []),
    [open, needle],
  );

  function pick(code: CountryScope) {
    setOpen(false);
    setFilter('');
    onChange(code);
  }

  return (
    <>
      <Pressable
        accessibilityLabel="Choose a country"
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={[styles.row, { borderColor: theme.border, backgroundColor: theme.surface }]}
      >
        <Text style={{ color: theme.text }}>
          Country: {value === null ? allCountriesLabel : countryName(value, language)}
        </Text>
      </Pressable>
      <Modal animationType="slide" onRequestClose={() => setOpen(false)} visible={open}>
        <View style={[styles.modal, { backgroundColor: theme.background }]}>
          <TextInput
            accessibilityLabel="Filter countries"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setFilter}
            placeholder="Filter countries"
            placeholderTextColor={theme.mutedText}
            style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
            value={filter}
          />
          <FlatList
            ListHeaderComponent={
              <Pressable accessibilityRole="button" onPress={() => pick(null)} style={styles.item}>
                <Text style={{ color: theme.text }}>{allCountriesLabel}</Text>
              </Pressable>
            }
            data={shown}
            keyExtractor={(item) => item.code}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <Pressable accessibilityRole="button" onPress={() => pick(item.code)} style={styles.item}>
                <Text style={{ color: theme.text }}>{item.names[language]}</Text>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 48, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, justifyContent: 'center' },
  modal: { flex: 1, padding: 16, paddingTop: 48, gap: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontSize: 16 },
  item: { minHeight: 48, justifyContent: 'center' },
});
