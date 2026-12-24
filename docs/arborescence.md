# Repository layout

The main directories that exist today. See [architecture.md](architecture.md) for how they fit together.

```text
zenith/
├── apps/
│   ├── api/                      # @zenith/api: Fastify API and BullMQ worker
│   │   ├── drizzle/              # SQL migrations and snapshots
│   │   ├── src/
│   │   │   ├── modules/          # account, auth, cities, favorites, indicator, instance,
│   │   │   │                     # notifications, preferences, sky, space, weather
│   │   │   ├── jobs/             # scheduled jobs
│   │   │   ├── db/               # Drizzle schema, migration runner, roles, city seed
│   │   │   ├── lib/              # configuration, auth, mailer, logger, Redis
│   │   │   ├── app.ts            # Fastify app factory (buildApp)
│   │   │   ├── server.ts         # API entry point
│   │   │   └── worker.ts         # worker entry point
│   │   └── test/                 # db tests (Testcontainers), fixtures, mocks, helpers
│   ├── web/                      # @zenith/web: React and Vite
│   │   ├── nginx/                # production server configuration
│   │   ├── scripts/              # CI screenshots
│   │   └── src/
│   │       ├── features/         # auth, ephemeris, home, legal, locations,
│   │       │                     # notifications, settings, sky, space, weather
│   │       ├── components/       # layout and navigation
│   │       ├── api/              # HTTP client for apps/api
│   │       ├── i18n/             # English and French texts
│   │       ├── seo/              # sitemap
│   │       ├── styles/
│   │       └── dev/, test/       # screenshot plan, test helpers
│   └── mobile/                   # @zenith/mobile: Expo and React Native
│       ├── scripts/              # dev:all, android:* and ios:simulator
│       └── src/
│           ├── features/         # account, ephemeris, favorites, home, location, space
│           ├── auth/             # sign-in, sign-up, session
│           ├── settings/         # server choice
│           ├── navigation/       # React Navigation
│           ├── components/       # shared components
│           ├── theme/            # light and dark palettes
│           ├── api/              # HTTP client for apps/api
│           └── dev/              # helpers of the run scripts
├── packages/
│   ├── core/src/                 # @zenith/core: aurora-index, cities, constellations,
│   │                             # ephemeris, light-pollution, providers, sky-day,
│   │                             # space-weather, time-zone, weather, testing
│   ├── cache/src/                # @zenith/cache: ports, adapters
│   └── weather/                  # @zenith/weather
│       ├── src/                  # domain, ports, application, adapters, testing
│       └── test/                 # provider tests, fixtures, mocks
├── bruno/                        # API request collection
├── data/light-pollution/         # committed light pollution grid
├── scripts/                      # Python data preparation
├── test/                         # shared msw server
├── docs/                         # user and technical documentation
├── .github/                      # workflows, CI scripts, issue and PR templates
├── docker-compose.yml            # db, redis, migrations, api, worker, web
├── docker-compose.dev.yml        # the same with hot reload and Mailpit
├── Dockerfile.dev                # image of the dev stack
├── Dockerfile.ci                 # image of the local CI run
├── devenv.nix                    # Nix development environment
├── package.json                  # npm workspaces root
└── vitest.config.ts              # unit and db test projects
```

The full product scope is in [project.md](project.md).
