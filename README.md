# Zenith

Zenith tells you when and where the sky is worth watching. It combines terrestrial weather, space weather and light pollution into two hourly scores from 0 to 100: the **aurora index** and the **night-sky index**.

[![CI](https://img.shields.io/github/actions/workflow/status/ASM-Studios/zenith/ci.yml?branch=dev&style=flat-square&label=CI)](https://github.com/ASM-Studios/zenith/actions/workflows/ci.yml)
[![Coverage](https://img.shields.io/codecov/c/github/ASM-Studios/zenith?style=flat-square&label=coverage)](https://codecov.io/gh/ASM-Studios/zenith)
[![License: GPL-3.0](https://img.shields.io/github/license/ASM-Studios/zenith?style=flat-square)](LICENSE)
[![Node >=24](https://img.shields.io/badge/node-%3E%3D24-5fa04e?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Last commit](https://img.shields.io/github/last-commit/ASM-Studios/zenith/dev?style=flat-square)](https://github.com/ASM-Studios/zenith/commits/dev)
[![Open issues](https://img.shields.io/github/issues/ASM-Studios/zenith?style=flat-square)](https://github.com/ASM-Studios/zenith/issues)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square)](CONTRIBUTING.md)

## Features

Available:

- Account authentication API (Better Auth, Argon2 password hashing)
- Scheduled jobs worker (BullMQ on Redis)
- Documented aurora and night-sky index methodology

Planned:

- Terrestrial weather with cloud cover per layer
- Space weather: Kp, OVATION aurora probability, solar wind, solar flares
- Light pollution from VIIRS night-time radiance
- Hourly aurora and night-sky indexes per location
- Favorite locations and notifications

## Stack

| Area | Technology |
| --- | --- |
| Language | TypeScript, Node.js 24 |
| Web | React, Vite |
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
| `packages/core` | Pure shared logic and types |
| `docs` | Index methodology, database, references |

The full target tree is in [docs/arborescence.md](docs/arborescence.md).

## Data sources and licences

Weather, space weather, map, star and light-pollution data come from third parties under their own licences. The licence and required attribution of each source are listed in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).

## Getting started

Prerequisites: [Docker](https://docs.docker.com/get-docker/) with the Compose plugin, and Node.js 24 (or [devenv](https://devenv.sh) with [direnv](https://direnv.net), which provides it).

```sh
cp .env.example .env
```

Fill every empty value announced by `# openssl rand -hex 32` (database and Redis passwords, `PASSWORD_PEPPER`, `BETTER_AUTH_SECRET`) with that command, or run `python3 .claude/scripts/env_file.py` instead of `cp` to generate them; the stack refuses to start without them. `SMTP_URL` and `MAIL_FROM` point to an SMTP server (Mailpit locally, a provider relay in production), where sign-up sends its verification link. Then:

```sh
docker compose up -d --build
```

The web app is served on `http://localhost:8080` and the API listens on `http://localhost:3000`. Rebuild after every code change. Stop with `docker compose down` (add `-v` to wipe the database).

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
| `npm run dev` | Start the API in watch mode (needs Postgres and Redis) |
| `npm run dev:web` | Start the web app on `http://localhost:5173` |
| `npm run dev:stack` | Start the whole stack in Docker with hot reload |
| `npm run dev:all` | Start the dev stack with Mailpit and the city data, then the mobile app (`--ios` or `--phone` to replace the Android emulator) |
| `npm run dev:down` | Stop the dev stack |
| `npm run lint` | Lint with oxlint |
| `npm run format:check` | Check formatting with Prettier |
| `npm test` | Run the tests |
| `npm run test:coverage` | Run the tests with coverage |
| `npm run build` | Build every workspace |
| `npm run check` | Lint, format, coverage and build, as in CI |

## Documentation

- [Aurora index](docs/aurora_index.md)
- [Mobile setup](docs/mobile-setup.md)
- [Night-sky index](docs/night_sky_index.md)
- [Database](docs/database.md)
- [Literature references](docs/literature_references.md)

## Data sources

- [NOAA SWPC](https://www.swpc.noaa.gov): Kp and OVATION aurora model
- [Earth Observation Group](https://eogdata.mines.edu): VIIRS night-time lights

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or a pull request. Report vulnerabilities as described in [SECURITY.md](SECURITY.md).

## AI usage

AI coding assistance is used on Zenith. This list is built from what the repository configures.

| Tool | Used for | Configured in |
| --- | --- | --- |
| [Claude Code](https://www.anthropic.com/claude-code) | Planning, writing, testing and reviewing changes, preparing commits and pull requests | [CLAUDE.md](CLAUDE.md), [.claude/settings.json](.claude/settings.json) |
| Claude Code skills and commands | Pull request, review, regression fix, security advisory and guideline workflows | [.claude/skills](.claude/skills), [.claude/commands](.claude/commands) |
| Claude Code subagents | Delegated implementation, review of large changes, pull request and CI lookups | [.claude/agents](.claude/agents), [zenith-pr skill](.claude/skills/zenith-pr/SKILL.md) |
| Claude Code advisor (Opus model) | Second opinion on blockers and sensitive choices | [CLAUDE.md](CLAUDE.md), [.claude/settings.json](.claude/settings.json) |
| `zenith-gh` MCP server | Gives the assistant the open pull requests and CI failures | [.mcp.json](.mcp.json), [.claude/mcp](.claude/mcp) |

Each member confirms and completes this list with the AI tools they use, including those the repository does not configure.

The project controls what the assistant produces with its rules and the [hooks](.claude/hooks) of its sessions, which also lint each edited TypeScript file:

- Review before commit: the staged changes get a `zenith-review` pass, run by the assistant, and a hook blocks its commit without a matching report.
- Local CI before push: a hook blocks the assistant's push until `npm run check` passes on the commit, and GitHub Actions runs the checks on pull requests.
- Human review: the assistant opens pull requests as drafts, and every pull request must be approved by another team member before merge (see [CONTRIBUTING.md](CONTRIBUTING.md)).

## License

Zenith is released under the [GNU GPL v3](LICENSE).
