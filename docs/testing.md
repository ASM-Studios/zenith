# Testing

`npm test` runs Vitest across the workspaces and works fully offline. `npm run check` adds lint, format, coverage and build.

## Mocking external APIs

HTTP is mocked with [msw](https://mswjs.io), which is also usable from web and mobile tests.

- `test/msw-server.ts` exports the shared `server`.
- `vitest.setup.ts` starts it before all tests, resets per-test handlers after each test and closes it at the end.
- Unmocked requests fail the test (`onUnhandledRequest: 'error'`), so a missing handler can never reach the network.

Register handlers inside a test with `server.use(...)`. They are dropped after the test.

## Fixtures convention

Each workspace keeps its test data under `<workspace>/test`:

```
<workspace>/test/fixtures/<provider>/<scenario>.json
<workspace>/test/mocks/<provider>.handlers.ts
```

- One folder per provider, one JSON file per scenario, named after what it represents (`forecast-ok.json`, `forecast-rate-limited.json`).
- Fixtures are real response bodies, trimmed to the fields the code reads.
- `<provider>.handlers.ts` builds msw handlers from the fixtures and exports one handler per scenario plus the URL.
- Tests import the handlers and pass them to `server.use(...)`.

`packages/weather/test/example-provider.test.ts` shows the pattern. Replace it with real providers as they land.

## Where tests live

Unit tests sit next to the code (`src/**/*.test.ts`). Tests that need fixtures or mocks sit in `<workspace>/test/`.

## Database tests

Tests that need Postgres live in `apps/api/test/db/` and run in the `db` Vitest project. The other tests run in the `unit` project and never start Docker.

- `apps/api/test/global-setup.ts` starts one `postgres:17` container per run with Testcontainers, applies the migrations from `apps/api/drizzle` and provides the URL as `databaseUrl`.
- `apps/api/test/setup-env.ts` sets `DATABASE_URL` from it. Static values (pepper, auth secret and URL) live in `apps/api/test/env.ts`.
- Better Auth uses the module-level `db`, so a rollback per test is not possible. Call `resetDb()` from `apps/api/test/helpers/reset-db.ts` in `beforeEach`: it truncates every table.
- `buildTestApp()` in `apps/api/test/helpers/build-test-app.ts` returns the Fastify app without listening or Redis, ready for `app.inject(...)`.

Docker must be running to execute the `db` project. To run only the Docker-free tests:

```
npx vitest run --project unit
```

## CI report on pull requests

Each run of `CI`, `Web screenshots`, `Mobile screenshots` and `Dev environment` ends with a `PR report` job. It posts a new comment on the pull request with the status of every job and a link to each screenshot, grouped by platform, then deletes the earlier report comments. Pull requests from forks get no comment, because their token cannot write.

- `Web screenshots` runs only on pull requests that touch `apps/web/**`, `packages/**` or the report code. `apps/web/scripts/screenshot.ts` captures every target of `apps/web/src/dev/screenshot-plan.ts` at a desktop (1280px) and a phone (390px) viewport, as `web-desktop-<screen>.png` and `web-phone-<screen>.png`, with the API mocked by `apps/web/scripts/screenshot-api.ts`. The plan has one target per route of `routes.tsx`, in English, and a test fails when a route has none. Pages behind a session are captured signed in.
- `Mobile screenshots` runs only on pull requests that touch `apps/mobile/**` or `packages/**`. It captures every screen as `android-<screen>.png` and `ios-<screen>.png`, see [Mobile screenshots](#mobile-screenshots).
- Every screenshot is uploaded as its own artifact with `archive: false`, so a link opens the image in the browser and not a zip. `Web screenshots` and `Mobile screenshots` do it in a loop with `.github/scripts/upload-screenshots/`, a small package of its own that only these jobs install, because `upload-artifact` takes one file at a time; `Dev environment` uses one `upload-artifact` step per file. The links need a GitHub login.
- The comment groups the screenshots as Web desktop, Web phone, Android and iOS, four per row.
- `.github/scripts/pr-report/` holds the code: `collect.mjs` reads the runs of the commit, `render.mjs` builds the markdown, `comments.mjs` posts and deletes. Its tests run with the unit project and use no network.
- Each screenshot is also uploaded as an asset of the `ci-screenshots` prerelease, named `pr-<number>-<commit>-<artifact id>-<file>`, so the comment embeds the image inline. The assets of earlier commits of the same pull request, and every asset older than 30 days, are deleted on each run, and a failed upload leaves the plain link. `contents: write` is granted to the report job only.
- The report only deletes comments written by a bot that carry its marker, and only older ones, so two reports finishing together leave one.

## Mobile screenshots

`apps/mobile/scripts/screenshot.ts` boots one device, opens the app in Expo Go and captures every screen in the same session.

- **Plan.** `apps/mobile/src/navigation/screen-paths.ts` gives each screen of the navigators its deep link path, and the path names the file. `apps/mobile/src/dev/screenshot-plan.ts` builds the targets from it. When you add a screen, add its path there: `apps/mobile/test/navigator-screens.test.ts` reads the navigators and names every screen that has none.
- **Deep links.** `exp://<host>:8081/--/<path>` opens a screen in Expo Go. A link only navigates: its query and fragment are dropped, so no parameter reaches a screen, and an unknown path is ignored. The app declares no URL scheme of its own, and the link mailed at sign-up still opens the web app.
- **Data.** `ZENITH_SCREENSHOTS=1` makes Metro load `src/screenshots/ScreenshotApp.tsx` in place of `App.tsx`. It saves a sample place and favorites on the device, then renders the app signed out. Without the variable, none of this is in the bundle. A local server on port 8080 answers the API calls from `src/dev/sample-api.ts`, so the app calls no external service. A path without a sample gets a 404 and a line in the job log. The Ephemeris screen uses the current date, so its image changes from day to day.
- **Checks.** The run waits for the space weather link to reach the sample server, then keeps an image once two captures in a row are equal. A screen that stays blank, keeps moving or shows an earlier screen fails the job, and its image is still in the report.
- **One macOS run.** Only `Mobile screenshots` uses macOS. Its `apps/mobile/**` filter covers the mobile scripts, and it starts the simulator with the script behind `npm run ios:simulator`, so it checks that script too. `Dev environment` keeps the clean Ubuntu and Fedora checks. Do not add a macOS job to another pull request workflow.

To take them on your machine, stop the stack first, because the sample server needs port 8080. On a Mac:

```
npm run screenshots -w @zenith/mobile -- ios /tmp/zenith-screenshots
```

On Linux, with Docker and `/dev/kvm`:

```
bash apps/mobile/scripts/dev-env/run-in-docker.sh ubuntu:24.04 /tmp/zenith-screenshots
```
