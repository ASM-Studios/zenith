zenith/
├── apps/
│   ├── api/                              # BACKEND · @zenith/api (Node.js + Fastify)
│   │   ├── src/
│   │   │   ├── modules/
│   │   │   │   ├── weather/              # terrestrial weather
│   │   │   │   ├── space/                # Kp, OVATION, solar wind, solar flares
│   │   │   │   ├── sky/                  # light pollution, sky data
│   │   │   │   ├── auth/                 # user accounts (Better Auth)
│   │   │   │   ├── favorites/            # favorite locations
│   │   │   │   ├── cities/               # GeoNames city index and search
│   │   │   │   ├── instance/             # instance identity and API contract version
│   │   │   │   └── notifications/        # rules, devices, push delivery
│   │   │   ├── jobs/                     # scheduled jobs (BullMQ)
│   │   │   ├── db/                       # Drizzle schema, migrations, demo seed
│   │   │   ├── lib/                      # Redis cache, config, logger, mailer, auth mail texts
│   │   │   ├── app.ts                    # Fastify app factory (buildApp)
│   │   │   ├── server.ts                 # API entry point
│   │   │   └── worker.ts                 # worker entry point
│   │   ├── test/                         # fixtures/<provider>, mocks/, db/ (Testcontainers), helpers/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── web/                              # FRONTEND · @zenith/web (React + Vite)
│   │   ├── e2e/                          # Playwright tests against the built app (docs/testing.md)
│   │   ├── public/
│   │   ├── scripts/                      # screenshots and the API stub they share with e2e/ and the mobile flows
│   │   ├── src/
│   │   │   ├── features/                 # weather, space, sky, favorites, notifications
│   │   │   ├── components/               # web UI components
│   │   │   ├── api/                      # HTTP client for apps/api
│   │   │   └── main.tsx
│   │   ├── index.html
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── vite.config.ts
│   │
│   └── mobile/                           # FRONTEND · @zenith/mobile (Expo / React Native)
│       ├── .maestro/                     # Maestro end-to-end flows (docs/testing.md)
│       ├── assets/
│       ├── src/
│       │   ├── features/                 # same split as web, own screens
│       │   ├── components/               # React Native components
│       │   ├── navigation/               # React Navigation stack
│       │   ├── api/                      # HTTP client for apps/api
│       │   └── dev/                      # adb parsing for the android:* commands
│       ├── scripts/                      # dev:all, android:emulator, android:phone and test:e2e runners (docs/mobile-setup.md)
│       ├── test/                         # API stub server and its contract with the Space tab
│       ├── App.tsx
│       ├── app.json
│       ├── metro.config.cjs                  # resolves @zenith/core from source
│       ├── package.json
│       └── tsconfig.json
│
├── packages/
│   ├── core/                             # SHARED · @zenith/core (pure computations, shared by web and mobile)
│       ├── src/
│       │   ├── ephemeris/                # Sun, Moon, twilights (Astronomy Engine)
│       │   ├── indicator/                # stargazing indicator
│       │   ├── aurora-index/             # hourly 0-100 aurora score (clouds, Sun, Moon, light pollution, OVATION)
│       │   ├── constellations/           # visibility, sky map projection, data/ (star catalog, constellation lines)
│       │   ├── types/                    # shared types (HourlyForecast…)
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
│   │
│   ├── cache/                            # SHARED · @zenith/cache (JSON cache over a key-value store, warn logger port; used by api, web and weather)
│       ├── src/
│       │   ├── ports/                    # interfaces (cache, store, logger)
│       │   ├── adapters/                 # JSON cache, store over Web Storage
│       │   └── index.ts
│       ├── package.json
│       └── tsconfig.json
│   │
│   └── weather/                          # SHARED · @zenith/weather (providers, retries, stale serving; used by api, web and mobile)
│       ├── src/
│       │   ├── domain/                   # pure rules (readings, errors, cache policy, registry)
│       │   ├── ports/                    # interfaces (remote readings)
│       │   ├── application/              # use cases (service, client, quota, retry)
│       │   ├── adapters/                 # http, providers
│       │   └── testing/                  # weather setup shared by the tests
│       ├── test/                         # provider tests, fixtures, msw handlers
│       ├── package.json
│       └── tsconfig.json
│
├── data/                                 # light pollution extract, demo data
├── scripts/                              # light pollution atlas and sky catalog preprocessing (Python)
├── docs/                                 # technical and user documentation
│
├── .github/
│   ├── workflows/
│   │   └── ci.yml                        # lint, tests, build
│   ├── ISSUE_TEMPLATE/
│   └── pull_request_template.md
│
├── docker-compose.yml                    # postgres, redis, api, worker, web
├── devenv.nix                            # development environment (Nix)
├── package.json                          # npm workspaces root
├── vitest.config.ts                      # unit and db test projects
├── vitest.setup.ts                       # msw server, shared by all tests
├── test/                                 # shared test helpers (msw server)
├── package-lock.json                     # single lockfile, at the root
├── .gitignore
├── ATTRIBUTIONS.md                       # data sources and licenses
└── README.md
