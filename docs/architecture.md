# Architecture

How Zenith is put together. The file layout is in [arborescence.md](arborescence.md), and each topic below links to its own page.

## Packages

| Workspace | Role | Depends on |
| --- | --- | --- |
| `packages/core` (`@zenith/core`) | Pure computations and Zod schemas: ephemerides, aurora index, constellations, light pollution lookup, cities, provider contracts | no workspace |
| `packages/cache` (`@zenith/cache`) | JSON cache with expiry over a key-value store | no workspace |
| `packages/weather` (`@zenith/weather`) | Weather providers, selection, retries, quota, stale serving | `core`, `cache` |
| `apps/api` (`@zenith/api`) | Fastify HTTP API and BullMQ worker | `core`, `cache`, `weather` |
| `apps/web` (`@zenith/web`) | React and Vite client | `core`, `cache`, `weather` |
| `apps/mobile` (`@zenith/mobile`) | Expo and React Native client | `core` |

Dependencies point from apps to packages, never the other way. `weather` and `cache` separate their domain or ports from their adapters.

```mermaid
flowchart LR
  web[Web] -->|"/api"| proxy[nginx or Vite proxy]
  proxy --> api[API]
  mobile[Mobile] -->|"server URL"| proxy
  api --> redis[(Redis)]
  api --> pg[(PostgreSQL)]
  api --> sources[Weather sources]
  worker[Worker] --> swpc[NOAA SWPC]
  worker --> redis
  worker -->|"internal route"| api
  web -.fallback.-> sources
```

## Path of a request

`apps/api/src/server.ts` reads the configuration (`lib/env.ts`), builds the dependencies and passes them to `buildApp` (`app.ts`), which registers one route plugin per concern of `modules/`. Queries are validated with Zod.

A weather request goes through the route, which lists the preferred sources (`provider` parameter, then the signed-in user's preferences), to the `WeatherService` of `@zenith/weather`: it chooses a provider, returns the cached value if fresh, else calls the provider and caches the answer.

| Routes | Purpose |
| --- | --- |
| `/api/weather/*` | Forecasts, air quality, pollen, alerts, list of sources |
| `/api/space-weather/*` | Kp, solar wind, flares, hemispheric power, aurora probability and oval |
| `/api/indicator` | Hourly aurora chances for a point |
| `/api/sky/light-pollution` | Light pollution ratio at a point |
| `/api/cities`, `/api/cities/pack/:country` | City search and offline pack |
| `/api/auth/*` | Better Auth |
| `/api/me/*` | Favorites, preferences, notification rules and devices, export (verified session) |
| `/api/instance`, `/ping` | Server identity for the mobile app, health check |

## Cache and stale data

- **Weather** is cached on demand, per provider, data type and location rounded to 2 decimals. Freshness, timeouts, retries, quotas and error answers are in [weather-providers.md](weather-providers.md#serving-weather-data).
- **Space weather** is written by the worker only. The API reads Redis, so a client request never reaches NOAA. See [space-weather-providers.md](space-weather-providers.md#refresh-and-endpoints).
- **Web client**: `createWeatherClient` asks the API, keeps the reading in `localStorage`, and calls Open-Meteo or MET Norway itself when the API cannot answer. See [weather-providers.md](weather-providers.md#clients-without-the-server).

## Worker and jobs

`apps/api/src/worker.ts` registers BullMQ job schedulers and removes the ones that no longer exist. It has no database access.

| Job | Every | Does |
| --- | --- | --- |
| `heartbeat` | 1 min | Writes `worker:heartbeat` in Redis |
| `space-weather-<type>` | 5 to 15 min | One per feed of `modules/space/space.feeds.ts` |
| `notification-rules` | 5 min | Calls `POST /internal/notifications/evaluate`; registered only with `INTERNAL_API_TOKEN` |

A job is a `JobDefinition` (`jobs/job.ts`), listed in `jobs/registry.ts`. Evaluation currently covers Kp rules; storage and delivery are in [database.md](database.md#notification-rules).

## Providers

Every source implements `WeatherProvider` or `SpaceWeatherProvider` from `@zenith/core`: [weather](weather-providers.md), [space weather](space-weather-providers.md).

The server registers, in this order of preference: Open-Meteo, MET Norway, Meteo-France vigilance (with `METEO_FRANCE_API_KEY`), MET Norway alerts, MeteoAlarm. The first one that covers the location and serves the data type wins, unless a preference says otherwise.

To add a weather provider:

1. Create `packages/weather/src/adapters/providers/<name>/`, following the [example provider](weather-providers.md#example-provider), with mocked tests ([testing.md](testing.md)).
2. Export it from `packages/weather`: the package root, or its own entry in `package.json` when it is for the server only.
3. Register it in `apps/api/src/modules/weather/weather.providers.ts`. No route changes.
4. If it needs no key and allows browser calls, consider adding it to `browserWeatherProviders` in `apps/web/src/features/weather/weather-client.ts`.
5. Credit it in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md) and in the web Sources page (`apps/web/src/features/legal/data-sources.ts`).

A space weather source replaces `spaceWeatherSource` in `apps/api/src/modules/space/source.ts`; there is no multi-source selection.

## Indices

Computed in `packages/core/src/aurora-index/`.

- `visibilityPercent`: clear sky times remaining darkness.
- `auroraScore`: the same factor times the OVATION probability, `null` past the OVATION forecast time.

`/api/indicator` combines the default hourly forecast, the cached aurora grid and the light pollution grid. Formulas: [aurora_index.md](aurora_index.md), [light-pollution.md](light-pollution.md). The [night-sky index](night_sky_index.md) is specified but not implemented.

## Clients

- **Web**: one folder per feature in `apps/web/src/features/`, pages under `/:lang` (`routes.tsx`), English and French in `i18n/locales/`. nginx (production) or Vite (development) forwards `/api` to the API.
- **Mobile**: React Navigation tabs and stack. It calls a server origin that the user can change ([mobile-setup.md](mobile-setup.md)). Its texts are in English in the components.
- Sun, Moon and constellation computations run on the client with `@zenith/core`.

## Authentication

Better Auth (`apps/api/src/lib/auth.ts`) with email and password, Argon2 hashes, and a required [email verification](email-verification.md). The web uses the session cookie. The mobile app sends a bearer token it keeps in the device secure store. Data model: [database.md](database.md). See also [account-export.md](account-export.md) and [account-deletion.md](account-deletion.md).
