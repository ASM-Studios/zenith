# Weather providers

Every weather source (Open-Meteo, MET Norway, Meteo-France...) implements the `WeatherProvider` interface from `@zenith/core`. The API only talks to that interface, so a source can be added, swapped or selected per data type without touching the routes.

## Contract

```ts
interface WeatherProvider {
  readonly id: string;
  readonly attribution: ProviderAttribution;
  readonly capabilities: ProviderCapabilities;
  readonly getCurrent?: (query: WeatherQuery) => Promise<CurrentConditions>;
  readonly getHourly?: (query: WeatherQuery) => Promise<HourlyForecast[]>;
  readonly getDaily?: (query: WeatherQuery) => Promise<DailyForecast[]>;
  readonly getAirQuality?: (query: WeatherQuery) => Promise<AirQuality>;
  readonly getPollen?: (query: WeatherQuery) => Promise<Pollen>;
  readonly getAlerts?: (query: WeatherQuery) => Promise<Alert[]>;
}
```

- `id`: stable identifier used in API parameters and user preferences (`open-meteo`, `met-norway`, `meteo-france`).
- `attribution`: source name, URL, licence and licence URL, shown on every data screen.
- `capabilities.coverage`: `{ kind: 'global' }` or `{ kind: 'regions', regions: BoundingBox[] }`. A box whose `west` is greater than its `east` crosses the antimeridian.
- `capabilities.dataTypes`: the data types the provider serves, among `current`, `hourly`, `daily`, `airQuality`, `pollen`, `alerts`. Implement exactly the matching methods.
- `WeatherQuery`: the `location` (`latitude`, `longitude`) and an optional `signal`. Pass the signal to `fetch` so the caller can enforce a timeout.

`offersDataType(provider, dataType, location)` tells whether a provider can serve a data type at a location. Use it to list the sources offered to the user.

## Data

Every type has a Zod schema next to it (`CurrentConditionsSchema`, `HourlyForecastSchema`...). The TypeScript type is inferred from the schema, and the schema validates data read back from the cache or received by the clients.

- Units are in the field names: `temperatureCelsius`, `windSpeedKmh`, `pressureHpa`, `precipitationMm`, `visibilityMeters`, percentages end with `Percent`. Convert to these units inside the provider.
- A value the source does not provide is `null`, never a missing field.
- Instants are ISO 8601 strings with a timezone (`2026-01-15T22:00:00Z`). Daily entries use the local calendar date of the location (`2026-01-15`).
- `condition` is one of `WEATHER_CONDITIONS`. Each provider maps its own codes (WMO codes, MET Norway symbol codes...) to that list.
- Hourly entries carry the cloud cover per layer (low, mid, high) needed by the night-sky and aurora indices.
- Alert severity follows the CAP scale `minor`, `moderate`, `severe`, `extreme`. Meteo-France vigilance colours and EUMETNET awareness levels (`2; yellow; Moderate`) map to it (yellow to moderate, orange to severe, red to extreme). Green is no alert. Alerts are sorted by start, then by severity, most severe first (`compareAlerts`).

## Errors

A provider throws only the errors from `@zenith/core`, keeping the original failure as `cause`:

| Failure | Error | `kind` |
|---|---|---|
| Request aborted through `signal` | `ProviderTimeoutError` | `timeout` |
| Network error, HTTP 5xx | `ProviderUnavailableError` | `unavailable` |
| HTTP 429 or quota exhausted | `ProviderQuotaError` (with `retryAfterSeconds` from `Retry-After`) | `quota` |
| Body that is not JSON or does not match the expected shape | `ProviderInvalidResponseError` | `invalid-response` |
| Location outside coverage, data type not served | `ProviderUnsupportedError` | `unsupported` |

Every error extends `ProviderError` and carries the `providerId`. The API reads `kind` to choose between serving stale cache and reporting the source as unavailable.

## Serving weather data

`packages/weather` holds the providers and the stale logic, `packages/cache` the cache they store into, and `apps/api/src/modules/weather` serves them to the clients. It depends only on `WeatherProvider`, so a new source needs no change there.

- **Registration.** `buildApp` takes `weatherProviders`, the list built at app start in `server.ts`. The order of the list is the default order of selection. Open-Meteo is registered first, so it is the default, then MET Norway, then Meteo-France vigilance when `METEO_FRANCE_API_KEY` is set, then MET Norway alerts, then MeteoAlarm (built in `apps/api/src/modules/weather/weather.providers.ts`). National alert sources come before the European ones. With `OFFLINE_MODE=true` the demo provider is the only one registered (see [offline-mode.md](offline-mode.md)).
- **Selection.** For each request, the first provider for which `offersDataType` holds wins, trying first the `provider` query parameter, then the signed-in user's source preference for the data type (`sourcePreferences.current`, `sourcePreferences.airQuality`...), then their `sourcePreferences.weather`, then the registration order. An unknown or unfit preference is skipped.
- **Cache.** Entries live in the Redis cache under `weather:<provider id>:<data type>:<latitude>:<longitude>`, the location rounded to 2 decimals (about 1 km); the provider is queried at that rounded location. A second request in the same cell inside the freshness TTL does not call the provider.
- **Freshness.** `current` 10 min, `hourly` 30 min, `daily` 3 h, `airQuality` 1 h, `pollen` 3 h, `alerts` 5 min. Redis keeps each entry 24 h longer so it can be served stale.
- **Timeout.** Each provider call gets an `AbortSignal` that fires after 10 s.
- **Retries.** A `timeout` or `unavailable` error is retried twice, after 200 ms then 400 ms, each attempt with its own 10 s signal. Other kinds are never retried. Only then does the stale entry serve, or the source count as unavailable.
- **Quota.** A `quota` error blocks the provider for its `retryAfterSeconds` (60 s when it gives none). While blocked no call leaves for it: the stale entry serves, or the answer is `quota` with the remaining seconds. The block lives in the cache, so every instance shares it.
- **Usage.** Each upstream call counts toward a daily counter per provider, and a warning is logged when it reaches 8000.
- **Status.** A reading is `fresh` or `stale`, and an unavailable source is an error carrying `status: "unavailable"`.

### Routes

`GET /api/weather/{current,hourly,daily,air-quality,pollen,alerts}?latitude=&longitude=[&provider=]`, open to anonymous clients. The answer is:

```json
{ "data": {}, "provider": { "id": "open-meteo", "attribution": {} }, "updatedAt": "2026-11-24T12:00:00.000Z", "status": "fresh" }
```

`data` follows the schema of the data type. `updatedAt` is when the provider answered, not when the client asked. `status` is `fresh`, or `stale` when the provider failed and the cached value is served instead.

### Sources

`GET /api/weather/sources?dataType=&latitude=&longitude=`, open to anonymous clients. `dataType` is one of `current`, `hourly`, `daily`, `airQuality`, `pollen`, `alerts` (the keys of `sourcePreferences`). The answer is:

```json
{ "dataType": "current", "sources": [{ "id": "open-meteo", "attribution": {} }, { "id": "met-norway", "attribution": {} }] }
```

The list holds the providers for which `offersDataType` holds at the location rounded like the readings, in registration order, so the first one is the default source. It is empty when no provider covers the point. A client shows these as the choices and saves one with `PUT /api/me/preferences`.

A missing or bad `dataType`, `latitude` or `longitude` answers `400 { error: "invalid_query", message, issues }`.

### Errors

| Case | Answer |
|---|---|
| Missing or out of range `latitude` / `longitude`, empty `provider` | `400 { error: "invalid_query", message: "latitude: ...", issues }` |
| No registered provider offers the data type at the location | `404 { error: "no_provider", dataType }` |
| `timeout`, `unavailable`, `quota`, `invalid-response` with a cached entry | `200` with the cached data, its `updatedAt` and `status: "stale"` |
| `timeout`, `unavailable`, `quota`, `invalid-response` without a cached entry | `503 { error: "source_unavailable", provider, reason: <kind>, status: "unavailable" }`, plus `Retry-After` on a quota error that gives one |
| `unsupported`, cached or not | `404 { error: "not_supported", provider }`: the source says it does not serve this, so an old value is not served |

A provider response that does not match the data schema counts as `invalid-response` and is never cached.

### Clients without the server

`createWeatherClient({ apiBaseUrl, direct })` asks the API first. On a network error, a non-2xx answer or a body it cannot read, it calls `direct`, a `WeatherService` built in the app over the same providers, with the same timeout, retries, quota block and stale rules. The reading has the same shape either way: `data`, `provider`, `updatedAt`, `status`. A reading the API served is kept through `direct.remember` under the cache key of its provider, with the API `updatedAt`, so `direct` can serve it stale later.

`createStorageStore(storage)` turns a `getItem`/`setItem` storage (`localStorage` on web, AsyncStorage on mobile) into the `CacheStore` that `direct` needs, with expiry. Readings fetched through `direct` or served by the API stay in that storage, so the last data survives with its `updatedAt` while every source is down.

## Example provider

`@zenith/core/testing` exports `createStubWeatherProvider`, a complete provider with fixed data. It is the reference implementation and the provider to use in tests. The demo stack uses another one, see [offline-mode.md](offline-mode.md). It is not exported from `@zenith/core`, so the web and mobile bundles never include it.

```ts
import { createStubWeatherProvider } from '@zenith/core/testing';

const provider = createStubWeatherProvider({
  id: 'stub-france',
  coverage: { kind: 'regions', regions: [{ south: 41.3, west: -5.2, north: 51.1, east: 9.6 }] },
  dataTypes: ['current', 'hourly'],
});

await provider.getCurrent?.({ location: { latitude: 48.85, longitude: 2.35 } });
```

Options: `id`, `coverage`, `dataTypes` (only the matching methods are present) and `error`, a `ProviderError` that every call rejects with, to test degraded mode.

A real provider follows the same shape:

```ts
export function createExampleProvider(baseUrl: string): WeatherProvider {
  const id = 'example';
  return {
    id,
    attribution: { name: 'Example', url: baseUrl, licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' },
    capabilities: { coverage: { kind: 'global' }, dataTypes: ['current'] },
    getCurrent: async ({ location, signal }) => {
      const url = new URL(`${baseUrl}?lat=${location.latitude}&lon=${location.longitude}`);
      return mapCurrent(await fetchJson({ providerId: id, url, schema: ExampleResponseSchema, signal }));
    },
  };
}
```

`fetchJson` (`packages/weather/src/adapters/providers/shared/fetch-json.ts`) validates the body with the schema and turns every failure into the errors above, an unexpected 4xx being an `invalid-response`. `mapCurrent` converts the validated response to `CurrentConditions`. Tests mock the HTTP calls with msw (see [testing.md](testing.md)).

## Open-Meteo

`createOpenMeteoProvider` (`packages/weather/src/adapters/providers/open-meteo`) needs no API key. Its data is under CC BY 4.0.

- Global coverage, data types `current`, `hourly` (48 hours), `daily` (7 days), `airQuality` and `pollen`.
- `airQuality` gives the European index, else the US index, else `null`.
- `pollen` covers Europe only: elsewhere every species is `null`, and the answer is cached like any other.
- `current`, `hourly`, `airQuality` and `pollen` are requested in GMT, `daily` in the local timezone of the location. Daily dates are read as they come, without applying a UTC offset.
- The requested variables are the keys of the row schemas, so a field is added in one place.
- WMO weather codes map to `WEATHER_CONDITIONS`. No code reports `sleet`, and an unknown code is an `invalid-response`.

## MET Norway

`createMetNorwayProvider` (`packages/weather/src/adapters/providers/met-norway`) uses Locationforecast 2.0 (`complete`) and needs no API key. Its data is under CC BY 4.0.

- Global coverage, data types `current`, `hourly` (48 hours) and `daily` (7 days). No air quality or pollen; alerts come from `met-norway-alerts`.
- Every request carries `User-Agent: zenith/1.0 <contact>`, the contact being `MET_NORWAY_CONTACT` (an email or a URL, the repository URL by default). Coordinates are sent with at most 4 decimals.
- Without `contact` (the web app), the provider sends no `User-Agent` and no `If-Modified-Since`, so the browser makes a simple CORS request that needs no preflight. The MET Norway terms accept the `Origin` header the browser adds as identification for low-volume sites. The web app only calls it when the API does not answer, and still waits for `Expires`.
- One forecast document per location feeds the three data types. It is kept in memory (500 locations at most) until its `Expires` time, 1 minute when the header is missing. After that the request carries `If-Modified-Since`, and a `304` keeps the stored document.
- Wind speeds are converted from m/s to km/h. `apparentTemperatureCelsius` and `visibilityMeters` are `null`, and `uvIndex` is the clear-sky index.
- `symbol_code` maps to `WEATHER_CONDITIONS` without its `_day`, `_night` or `_polartwilight` suffix, which gives `isDay` (`null` for polar twilight). An unknown code is an `invalid-response`.
- `daily` groups the 6-hour blocks (00, 06, 12 and 18 UTC) by UTC date, and takes the condition of the 12 UTC block. The first and the last day can be partial.

## MET Norway alerts

`createMetNorwayAlertsProvider({ contact })` (`packages/weather/src/adapters/providers/met-norway-alerts`) reads MetAlerts 2.0 (`current.json?lat=&lon=&lang=en`), the current warnings of MET Norway for a point. It needs no API key, sends the same `User-Agent` as MET Norway and shares its attribution (CC BY 4.0).

- Data type `alerts` only, under its own id `met-norway-alerts`, since the forecast provider `met-norway` covers the whole world and MetAlerts only Norway.
- Server only: it is exported from `@zenith/weather/met-norway-alerts`, not from the package root, so the country boxes stay out of the web bundle.
- Coverage is 98 boxes over Norway, Svalbard and Jan Mayen, plus 30 km of sea, from the Natural Earth 1:50m country outlines (public domain): `scripts/country_boxes.py <countries.geojson> packages/weather/src/adapters/providers/shared/country-boxes.json NO` (which adds or replaces the listed countries in the file, read through `countryCoverage`) keeps each 0.25 degree cell whose center is in Norway, or at sea within 30 km of it. A cell whose center is in another country is left out, so Gothenburg, Kiruna or Murmansk are not covered; a few border points are (Stromstad, Kilpisjarvi), and MetAlerts answers them with no alert.
- Land and marine warnings are both returned. Marine ones only reach points at sea, so within the 30 km margin; the fishing banks further offshore are not covered.
- `awareness_level` gives the severity and `awareness_type` the type through `parseAwarenessLevel` and `alertTypeOfAwarenessType` in `@zenith/core`: wind `wind`, snow and ice `snow-ice`, thunderstorms `thunderstorm`, fog `fog`, high and low temperature `heat` and `cold`, coastal events `coastal`, forest fires `forest-fire`, avalanches `avalanche`, rain `rain`, floods and rain floods `flood`, anything else `other`.
- Each warning becomes one alert with its MET id, the title `<event>, <colour> level, <area>` (for example `Gale, yellow level, Roest Bank`), the English description and `when.interval` as `startsAt` and `endsAt`. Green, cancelled and ended warnings are left out.

## MeteoAlarm

`createMeteoAlarmProvider()` (`packages/weather/src/adapters/providers/meteoalarm`) reads the MeteoAlarm feeds of EUMETNET (`feeds.meteoalarm.org/api/v1/warnings/feeds-<country>`), one JSON feed per country with the warnings of its national weather service. It needs no key. Its data is under CC BY 4.0, credited as `MeteoAlarm, data provided by EUMETNET members`.

- Server only: it is exported from `@zenith/weather/meteoalarm`. The feeds send no CORS header and weigh up to several megabytes.
- Data type `alerts` only, registered last so the national sources answer first where they cover the point.
- Countries: the 37 feeds of `countries.ts`. Andorra and Luxembourg are left out: MeteoAlarm gives neither outlines nor zone codes for them.
- Countries whose warnings describe their areas as CAP polygons (Estonia, Iceland, Israel, Latvia, the Netherlands, Norway, Slovenia, Sweden, Switzerland, Ukraine and the United Kingdom) are covered by their boxes from `shared/country-boxes.json`, widened by 0.25 degree so a border town such as Geneva is covered.
- The other countries name their areas by code: `EMMA_ID`, or a `NUTS2`, `NUTS3`, `CISORP`, `WARNCELLID` or `FIPS` code that MeteoAlarm maps to an `EMMA_ID`. A point is placed in its EMMA zones by their outlines (`emma-zones.json`, 2019 zones of 30 countries, grouped by country) through the outline lookup shared with the vigilance departments: every zone holding the point, else the nearest within 3 km. Coverage adds the zone boxes widened by 0.05 degree.
- A point is matched against every country whose widened boxes hold it and the country of each of its zones. A point in none of them, such as Andorra, is `unsupported`, so the next source can answer.
- Each country feed is kept in memory 5 minutes after it is read, as the current warnings with their parsed polygons, and fetched again on the next request after that. Callers asking at the same time share one request, which has its own 30 s timeout: a caller that gives up does not cancel it for the others, and a failed request is retried by the next call.
- A warning is kept when it is not a `Cancel`, not named in the `references` of another warning of the feed (so an update replaces the warning it updates), has an `awareness_level` above green, a start (`onset`, else `effective`) and at least one readable polygon. A malformed warning is skipped, not the whole feed.
- The zones and aliases come from the MeteoAlarm geocode files (`MeteoAlarm_Geocodes_<date>.json` and `MeteoAlarm_Geocodes-Aliases_<date>.csv`, https://gitlab.com/meteoalarm-pm-group/documents), converted by `scripts/emma_zones.py <geocodes.json> <aliases.csv> <emma-zones.json> <emma-aliases.json>`: outlines simplified to 0.01 degree (about 1 km) and rounded to 3 decimals, about 1.1 MB. MeteoAlarm publishes a new version every few months; rerun the script on it.
- The English `info` block is used, else the first one. `awareness_level` and `awareness_type` map to severity and type through `@zenith/core`, as for MET Norway alerts.
- An area is matched by its polygons when it has a readable one, else by its zone codes resolved through `emma-aliases.json`. An alert is returned for each warning one of whose areas holds the point or one of its zones, with the warning identifier, the title `<event>, <colour> level, <area>`, the description, `onset` as `startsAt` and `expires` as `endsAt`. Warnings already expired are left out.

## Meteo-France vigilance

`createMeteoFranceVigilanceProvider({ apiKey })` (`packages/weather/src/adapters/providers/meteo-france-vigilance`) reads the vigilance map of the Meteo-France portal (`DPVigilance`, `cartevigilance/encours`), with the portal API key sent in the `apikey` header. Its data is under Licence Ouverte 2.0.

- Server only: it is exported from `@zenith/weather/meteo-france-vigilance`, not from the package root, so neither the key nor the department outlines reach the web bundle. The API registers it only when `METEO_FRANCE_API_KEY` is set; without it, MeteoAlarm answers `/api/weather/alerts` in France.
- Data type `alerts` only. Coverage is the bounding boxes of the 96 metropolitan departments, widened by 0.05 degree; overseas departments are not covered.
- A point is placed in the department whose outline contains it, else in the nearest one within 3 km (simplified coastlines), through the outline lookup of `shared/outline-locator.ts`, else the answer is `not_supported`. Alerts of the department (`dd`) and of its coast (`dd10`, waves and submersion) are both returned.
- Colours map to the CAP scale through `severityOfAwarenessLevel` in `@zenith/core`: yellow `moderate`, orange `severe`, red `extreme`; green is no alert.
- Phenomena map to `ALERT_TYPES`: wind `wind`, rain `rain`, thunderstorms `thunderstorm`, floods `flood`, snow and ice `snow-ice`, heat wave `heat`, extreme cold `cold`, avalanches `avalanche`, waves and submersion `coastal`, anything else `other`.
- Each colour range of the map becomes one alert, with `startsAt` and `endsAt` from the range. Ranges of the same domain, phenomenon and colour that touch or overlap are merged. A phenomenon with no range, such as floods, spans its whole period. Ranges already over are left out.
- The outlines come from france-geojson (IGN Admin Express COG 2018, Licence Ouverte), rounded to 3 decimals by `scripts/department_outlines.py <input.geojson> <output.json>` from `departements-version-simplifiee.geojson`.
