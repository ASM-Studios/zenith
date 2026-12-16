import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import * as Location from 'expo-location';
import { isCityQuery } from '@zenith/core';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { api } from '../../api/api.ts';
import { PrimaryButton } from '../../components/PrimaryButton.tsx';
import type { RootStackParamList } from '../../navigation/routes.ts';
import { useTheme } from '../../theme/ThemeProvider.tsx';
import { useFavorites } from '../favorites/FavoritesProvider.tsx';
import { locateDevice } from './device-location.ts';
import { searchCities } from './city-search.ts';
import { createLocalCities } from './local-cities.ts';
import { CountryPicker } from './CountryPicker.tsx';
import type { Place, PlaceResult } from './place.ts';
import { usePlace } from './PlaceProvider.tsx';
import { createSelectedCountryStore, type CountryScope } from './selected-country.ts';

const countryStore = createSelectedCountryStore(AsyncStorage);
const localCities = createLocalCities(AsyncStorage, api);
const searchDebounceMs = 300;

const messages = {
  searchLabel: 'Search a place',
  positionButton: 'Use my position',
  noResults: 'No place found',
  searchFailed: 'Search failed, check your connection',
  permissionDenied: 'Location permission denied, search for a place instead',
  favoriteFailed: 'Could not add this favorite. Check your connection and try again.',
  locationUnavailable: 'Position unavailable, search for a place instead',
} as const;

type SearchOutcome = { query: string; country: CountryScope; results: PlaceResult[]; failed: boolean };

function outcomeMessage(outcome: SearchOutcome | null, query: string, country: CountryScope): string | null {
  if (outcome === null || outcome.query !== query || outcome.country !== country) {
    return null;
  }
  if (outcome.failed) {
    return messages.searchFailed;
  }
  return outcome.results.length === 0 ? messages.noResults : null;
}

export function LocationSearchScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'LocationSearch'>>();
  const adding = route.params?.mode === 'favorite';
  const { selectPlace } = usePlace();
  const { has, toggle } = useFavorites();
  const [query, setQuery] = useState('');
  const [outcome, setOutcome] = useState<SearchOutcome | null>(null);
  const [chosenCountry, setChosenCountry] = useState<CountryScope | undefined>(undefined);
  const country = chosenCountry ?? null;
  const [notice, setNotice] = useState<string | null>(null);
  const searching = isCityQuery(query);

  useEffect(() => {
    let current = true;
    void countryStore.load().then((code) => current && setChosenCountry((chosen) => chosen ?? code));
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (country !== null) {
      void localCities.keep(country).catch(() => undefined);
    }
  }, [country]);

  useEffect(() => {
    if (!searching) {
      return undefined;
    }
    let current = true;
    const timer = setTimeout(() => {
      searchCities(api, query, country, localCities)
        .then((results) => current && setOutcome({ query, country, results, failed: false }))
        .catch(() => current && setOutcome({ query, country, results: [], failed: true }));
    }, searchDebounceMs);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, country, searching]);

  function chooseCountry(scope: CountryScope) {
    setChosenCountry(scope);
    void countryStore.save(scope).catch(() => undefined);
  }

  async function choose(place: Place) {
    const chosen = { name: place.name, latitude: place.latitude, longitude: place.longitude };
    if (!adding) {
      selectPlace(chosen);
      navigation.goBack();
      return;
    }
    try {
      if (!has(chosen)) {
        await toggle(chosen);
      }
      navigation.goBack();
    } catch {
      setNotice(messages.favoriteFailed);
    }
  }

  async function locateMe() {
    const located = await locateDevice(Location);
    if (located.status === 'granted') {
      await choose(located.place);
    } else {
      setNotice(located.status === 'denied' ? messages.permissionDenied : messages.locationUnavailable);
    }
  }

  const results = searching ? (outcome?.results ?? []) : [];
  const statusMessage = searching ? outcomeMessage(outcome, query, country) : null;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <CountryPicker onChange={chooseCountry} value={country} />
      <TextInput
        accessibilityLabel={messages.searchLabel}
        autoCapitalize="none"
        autoCorrect={false}
        onChangeText={setQuery}
        placeholder={messages.searchLabel}
        placeholderTextColor={theme.mutedText}
        style={[styles.input, { color: theme.text, borderColor: theme.border, backgroundColor: theme.surface }]}
        value={query}
      />
      <PrimaryButton label={messages.positionButton} onPress={() => void locateMe()} />
      {notice === null ? null : <Text style={{ color: theme.mutedText }}>{notice}</Text>}
      {statusMessage === null ? null : <Text style={{ color: theme.mutedText }}>{statusMessage}</Text>}
      <FlatList
        data={results}
        keyExtractor={(item) => `${item.latitude},${item.longitude}`}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <Pressable accessibilityRole="button" onPress={() => void choose(item)} style={styles.row}>
            <Text style={[styles.name, { color: theme.text }]}>{item.name}</Text>
            {item.detail === '' ? null : <Text style={{ color: theme.mutedText }}>{item.detail}</Text>}
          </Pressable>
        )}
      />
      <Text style={[styles.footer, { color: theme.mutedText }]}>City data: GeoNames, CC BY 4.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, fontSize: 16 },
  row: { minHeight: 48, paddingVertical: 8, justifyContent: 'center' },
  footer: { fontSize: 12 },
  name: { fontSize: 16, fontWeight: '600' },
});
