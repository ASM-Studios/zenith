# Offline mode

`OFFLINE_MODE=true` runs the stack for a demo with no external provider: weather, alerts, air quality, pollen, space weather and the hourly indicator show generated data, with no network and no API key. It is off by default. Any value other than `true` or `false` stops the API and the worker at startup.

## Start the demo stack

Building the images needs the network once. City search reads GeoNames, which is also downloaded once; without it, open the weather of a point with `/en/weather?lat=48.86&lon=2.35`.

```sh
python3 .claude/scripts/env_file.py
# set OFFLINE_MODE=true in .env
docker compose build
docker compose up -d
docker compose run --rm seed-cities
```

From then on the network can be cut:

```sh
docker compose up -d
```

To leave the mode, set `OFFLINE_MODE=false` and run `docker compose up -d` again. The dev stack (`docker-compose.dev.yml`) reads the same variable.

## What it serves

The mode is read once, when the API and the worker start. It selects the providers, the Redis namespace and whether notifications run.

| Data | Provider | Code |
|---|---|---|
| Every weather data type, worldwide | `createDemoWeatherProvider` | `packages/weather/src/adapters/providers/demo` |
| Every space weather data type | `createDemoSpaceWeatherProvider` | `apps/api/src/modules/space/demo` |

- The data is computed from the clock and the point, not recorded, so it needs no third-party licence. The same clock and point always give the same values, and the forecast of an hour does not change as time passes.
- Times follow the clock: 48 hours from the current hour, 7 days from the local date, a Kp for the current 3 hour window and 3 days of forecast, flares of the last 7 days.
- Day and night come from the real position of the Sun. Everything else is only plausible.

## Telling it from real readings

- Every answer carries the provider id `zenith-demo` and the name `Zenith demo data, not real readings`, which the web and mobile apps show as the source. It is the only entry of the source selector, and a saved preference for a real source is ignored.
- The alert title starts with `Demo`.
- Redis keys and jobs live under `zenith:demo:` instead of `zenith:`, so switching the mode on the same Redis never mixes demo and real readings.
- Notifications are off, even with `INTERNAL_API_TOKEN` set: a demo Kp must not reach a phone as a real aurora alert.
- The footer and the Sources page of the web app still list the real providers, because they describe the product and not the data on screen.

## What can still reach the network

- The browser calls Open-Meteo or MET Norway itself when the API does not answer (see [Clients without the server](weather-providers.md#clients-without-the-server)). It never does while the API is up, since the demo provider serves every data type everywhere.
- Sign-up mails go to `SMTP_URL`.
