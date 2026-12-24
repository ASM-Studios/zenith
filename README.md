# Zenith

Zenith tells you when and where the sky is worth watching. It combines terrestrial weather, space weather and light pollution into an hourly **aurora score** from 0 to 100, on the web and on mobile.

[![CI](https://img.shields.io/github/actions/workflow/status/ASM-Studios/zenith/ci.yml?branch=dev&style=flat-square&label=CI)](https://github.com/ASM-Studios/zenith/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/codecov/c/github/ASM-Studios/zenith?style=flat-square&label=coverage)](https://codecov.io/gh/ASM-Studios/zenith)
[![License: GPL-3.0](https://img.shields.io/github/license/ASM-Studios/zenith?style=flat-square)](LICENSE)
[![Node >=24](https://img.shields.io/badge/node-%3E%3D24-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Last commit](https://img.shields.io/github/last-commit/ASM-Studios/zenith/dev?style=flat-square)](https://github.com/ASM-Studios/zenith/commits/dev)
[![Open issues](https://img.shields.io/github/issues/ASM-Studios/zenith?style=flat-square)](https://github.com/ASM-Studios/zenith/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

## Features

- Weather: current conditions, 48 h and 7 day forecasts, choice of source (web)
- Space weather: Kp, solar wind, flares, auroral power, aurora forecast
- Hourly usable sky and aurora score, light pollution included
- Sun and Moon times; sky map and constellations (web)
- Favorite places, and an optional account with data export and deletion
- Notification rules (the apps receive no push notification yet)

See the [user guide](docs/user-guide.md) and the [architecture](docs/architecture.md).

## Stack

| Area | Technology |
| --- | --- |
| Language | TypeScript, Node.js 24 |
| Web | React, Vite |
| Mobile | Expo, React Native |
| API | Fastify, Zod, Better Auth |
| Data | PostgreSQL, Drizzle ORM, Redis |
| Jobs | BullMQ worker |
| Tooling | npm workspaces, Vitest, oxlint, Prettier |
| Infra | Docker Compose, devenv, GitHub Actions |

## Repository layout

| Path | Content |
| --- | --- |
| `apps/api` | HTTP API and scheduled-jobs worker |
| `apps/web` | Web app (React, Vite) |
| `apps/mobile` | Mobile app (Expo, React Native) |
| `packages/core` | Pure shared logic and types |
| `packages/cache` | Cache used by the API and the web app |
| `packages/weather` | Weather providers used by the API and the web app |
| `docs` | User and technical documentation |

The full tree is in [docs/arborescence.md](docs/arborescence.md).

## Data sources and licences

Weather, space weather, map, star and light-pollution data come from third parties under their own licences. The licence and required attribution of each source are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## Getting started

Prerequisites: [Docker](https://docs.docker.com/get-docker/) with the Compose plugin, and Node.js 24 (or [devenv](https://devenv.sh) with [direnv](https://direnv.net), which provides it).

```sh
cp .env.example .env
```

Fill every empty value announced by `# openssl rand -hex 32` (database and Redis passwords, `PASSWORD_PEPPER`, `BETTER_AUTH_SECRET`) with that command, or run `python3 .claude/scripts/env_file.py` instead of `cp` to generate them; the stack refuses to start without them. `SMTP_URL` and `MAIL_FROM` point to the SMTP server that sends the sign-up verification link. `docker-compose.yml` has no mail server, and the `localhost:1025` of `.env.example` is not reachable from its containers: set a real relay, or use the dev stack below, which includes Mailpit. `INTERNAL_API_TOKEN` (same command) is optional and enables the notification job. Then:

```sh
docker compose up -d --build
```

The web app is served on `http://localhost:8080` and the API listens on `http://localhost:3000`. Rebuild after every code change. Stop with `docker compose down` (add `-v` to wipe the database).

The city search is empty until you load the city list once (it downloads from GeoNames):

```sh
docker compose run --rm --build seed-cities
```

With the dev stack, add `-f docker-compose.dev.yml` after `docker compose`.

To work on the code without rebuilding after every change, start the dev stack instead. It mounts the sources and reloads the API, the worker and the web app on change:

```sh
npm run dev:stack
```

It serves the same ports (`WEB_PORT`, `API_PORT`) as the production stack, so stop one before starting the other.

To run the web app, the backend and the mobile app together, install the dependencies and start everything with one command:

```sh
npm ci
npm run dev:all
```

It creates `.env` when it is missing, starts the dev stack with Mailpit, waits until every service is healthy, then boots the Android emulator and starts Expo on it. Add `-- --phone` for a phone plugged in over USB, or `-- --ios` for the iOS simulator (macOS only). The web app is on `http://localhost:8080` and Mailpit on `http://localhost:8025` (`http://10.0.2.2:8025` inside the emulator). The stack keeps running when you stop Expo; stop it with `npm run dev:down`. The emulator needs `/dev/kvm`; see [docs/mobile-setup.md](docs/mobile-setup.md) for the tooling, the other targets and the server setting of the app.

For development tooling, install the dependencies once:

```sh
npm ci
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the API in watch mode (needs `DATABASE_URL` and `REDIS_URL` of a Postgres and a Redis you run; the compose files publish neither) |
| `npm run dev:web` | Start the web app on `http://localhost:5173` |
| `npm run dev:stack` | Start the whole stack in Docker with hot reload |
| `npm run dev:all` | Start the dev stack with Mailpit and the city data, then the mobile app (`--ios` or `--phone` to replace the Android emulator) |
| `npm run dev:down` | Stop the dev stack |
| `npm run lint` | Lint with oxlint |
| `npm run format:check` | Check formatting with Prettier |
| `npm test` | Run the tests (database tests need Docker) |
| `npm run test:coverage` | Run the tests with coverage |
| `npm run build` | Build every workspace |
| `npm run check` | Lint (workflows too, needs `actionlint`), format, coverage and build, as in CI |

## Documentation

- [User guide](docs/user-guide.md)
- [Architecture](docs/architecture.md)
- [Weather providers](docs/weather-providers.md) and [space weather providers](docs/space-weather-providers.md)
- [Aurora index](docs/aurora_index.md), [night-sky index](docs/night_sky_index.md), [light pollution](docs/light-pollution.md)
- [Database](docs/database.md), [testing](docs/testing.md), [mobile setup](docs/mobile-setup.md)
- [Literature references](docs/literature_references.md)

## Data sources

- [NOAA SWPC](https://www.swpc.noaa.gov): Kp and OVATION aurora model
- [Earth Observation Group](https://eogdata.mines.edu): VIIRS night-time lights

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or a pull request. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## License

Zenith is released under the [GNU GPL v3](LICENSE).
