# Space weather providers

Every space weather source (NOAA SWPC today) implements the `SpaceWeatherProvider` interface from `@zenith/core`, so a source such as GFZ Kp can be added without touching its consumers.

## Contract

```ts
interface SpaceWeatherProvider {
  readonly id: string;
  readonly attribution: ProviderAttribution;
  readonly capabilities: SpaceWeatherProviderCapabilities;
  readonly getKp?: (query: SpaceWeatherQuery) => Promise<Kp>;
  readonly getSolarWind?: (query: SpaceWeatherQuery) => Promise<SolarWind>;
  readonly getFlares?: (query: SpaceWeatherQuery) => Promise<SolarFlare[]>;
  readonly getAuroraGrid?: (query: SpaceWeatherQuery) => Promise<AuroraGrid>;
  readonly getHemisphericPower?: (query: SpaceWeatherQuery) => Promise<HemisphericPower>;
}
```

- `capabilities.dataTypes`: the data types served, among `kp`, `solarWind`, `flares`, `auroraGrid`, `hemisphericPower`. Implement exactly the matching methods. `offersSpaceWeatherDataType(provider, dataType)` checks both.
- `SpaceWeatherQuery` has no location, the data is planetary. It carries an optional `signal` to pass to `fetch`.

## Data

Every type has a Zod schema (`KpSchema`, `SolarWindSchema`...) from which the type is inferred.

- Units are in the field names. A value the source does not provide is `null`. Instants are ISO 8601 strings with a timezone.
- `Kp` holds the latest reading and the forecast entries, each `estimated` or `predicted`.
- `bzNanotesla` is signed, negative when southward.
- A flare in progress has a `null` `endTime`.
- `AuroraGrid` points are in geographic coordinates. Longitudes go from -180 to 180, so a provider converts sources that count from 0 to 360.

## Errors

Providers throw only the errors from `@zenith/core`, as described in [weather-providers.md](weather-providers.md#errors).

## NOAA SWPC

`createSwpcProvider` (`apps/api/src/modules/space/swpc`) is the source in use, unless `OFFLINE_MODE=true` replaces it with demo data (see [offline-mode.md](offline-mode.md)). SWPC times without a zone are UTC.

| Data | Product | Notes |
|---|---|---|
| `kp` | `products/noaa-planetary-k-index-forecast.json` | `current` is the latest observed or estimated window that has started |
| `solarWind` | `json/rtsw/rtsw_wind_1m.json`, `rtsw_mag_1m.json` | newest `active` reading; `bz_gsm`, `null` when the magnetometer is more than 10 min away |
| `flares` | `json/goes/primary/xray-flares-7-day.json` | oldest first; a flare without a peak class yet, or an unreadable row, is left out |
| `auroraGrid` | `json/ovation_aurora_latest.json` | stored as a 360 by 181 raster, longitude 0..359 mapped to -180..179 |
| `hemisphericPower` | `text/aurora-nowcast-hemi-power.txt` | plain text, newest row, gigawatts per hemisphere |

## Refresh and endpoints

The worker runs one `space-weather-<dataType>` job per entry of `space.feeds.ts` and writes the result to Redis for 24 hours. The API only reads that cache, so a client request never reaches SWPC.

| Endpoint | Refreshed every | Stale after |
|---|---|---|
| `GET /api/space-weather/kp` | 15 min | 60 min |
| `GET /api/space-weather/solar-wind` | 5 min | 20 min |
| `GET /api/space-weather/flares` | 10 min | 45 min |
| `GET /api/space-weather/hemispheric-power` | 10 min | 45 min |
| `GET /api/space-weather/aurora/probability?latitude&longitude` | 5 min | 30 min |
| `GET /api/space-weather/aurora/oval` | 5 min | 30 min |

The two aurora endpoints read the same raster. `probability` answers `{ observationTime, forecastTime, probabilityPercent }` for the position, `oval` the cells above 0 percent. An invalid position is `400` `{ error: 'invalid_query', message }`.

A response is `{ data, provider: { id, attribution }, updatedAt, status }`, with `status` `fresh` or `stale`. Before the first successful refresh, or after 24 hours without one, it is `503` `{ error: 'no_data' }`.

## Fixtures

`createStubSpaceWeatherProvider` from `@zenith/core/testing` serves fixed data without network access, and can restrict its data types or fail with a given error.
