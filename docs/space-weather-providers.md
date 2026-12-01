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

## Fixtures

`createStubSpaceWeatherProvider` from `@zenith/core/testing` serves fixed data without network access, and can restrict its data types or fail with a given error.
