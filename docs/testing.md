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

## Web end-to-end tests

Playwright drives Chromium against the built web app. One command builds the app, serves it with `vite preview` on a free port and runs `apps/web/e2e/*.spec.ts`:

```
npm run test:e2e --workspace=@zenith/web
```

It needs no API, database or `.env`. `npm run check` does not run this suite. Arguments after `--` go to `playwright test`, for example `-- language.spec`.

### Browser

Install it once with `npx playwright install --with-deps chromium`. Where the downloaded browser cannot start (NixOS), point `E2E_CHROMIUM_PATH` at an installed Chromium:

```
E2E_CHROMIUM_PATH="$(which chromium)" npm run test:e2e --workspace=@zenith/web
```

### Network

Specs import `test` and `expect` from `apps/web/e2e/fixtures.ts`, never from `playwright/test`: the fixture is what mocks the network. API calls get the responses of `apps/web/scripts/stub-response.ts`, shared with the screenshots, as a signed-out visitor unless the spec sets `test.use({ session: 'member' })`. A test fails and lists the request when the page calls an API path without a stub, another host or a WebSocket. Add the missing response to the stub. `stubResponse` takes a path, a method and a session and needs no browser, so another client can serve it.

### Accessibility

`apps/web/e2e/accessibility.spec.ts` runs [axe](https://github.com/dequelabs/axe-core) with its WCAG 2.0, 2.1 and 2.2 A and AA rules on every target of `apps/web/src/dev/screenshot-plan.ts`, in English, light and dark, signed out and signed in. A new page is checked as soon as it has its screenshot target. A failure lists the rule, the selector of the element, what to fix and a link to the rule. Fix the cause, with the tokens of `apps/web/src/styles/tokens.css`. No rule or element is excluded.

Axe finds only part of the problems. It does not judge the content of the globe and map drawings, SVG text contrast, states reached by an interaction, phone widths, or whether a page makes sense read aloud. Keyboard and TalkBack reviews stay manual ([#56](https://github.com/ASM-Studios/zenith/issues/56)).

### Reading a failure

The terminal lists each failed test with its error and the paths of its files, relative to `apps/web`:

- `test-results/<test>/test-failed-1.png`: the screenshot.
- `test-results/<test>/error-context.md`: the accessibility tree of the page, the quickest thing for an agent to read.
- `test-results/<test>/trace.zip`: the trace.
- `playwright-report/index.html`: the HTML report. `npx playwright show-report` from `apps/web` serves it to your own browser, traces included. `npx playwright show-trace <path>` opens one trace directly, but needs the browser downloaded by Playwright.

In CI, the `Web end-to-end tests` workflow runs on pull requests that touch `apps/web/**` or `packages/**`. It uploads both folders as the `web-e2e-report` artifact: download it with `gh run download <run-id> -n web-e2e-report`.

## CI report on pull requests

Each run of `CI`, `Web screenshots` and `Dev environment` ends with a `PR report` job. It posts a new comment on the pull request with the status of every job and a link to each screenshot, grouped by platform, then deletes the earlier report comments. Pull requests from forks get no comment, because their token cannot write.

- `Web screenshots` runs only on pull requests that touch `apps/web/**`, `packages/**` or the report code. `apps/web/scripts/screenshot.ts` captures every target of `apps/web/src/dev/screenshot-plan.ts` at a desktop (1280px) and a phone (390px) viewport, as `web-desktop-<screen>.png` and `web-phone-<screen>.png`, with the API mocked by `apps/web/scripts/screenshot-api.ts`. The plan has one target per route of `routes.tsx`, in English, and a test fails when a route has none. Pages behind a session are captured signed in.
- Every screenshot is uploaded as its own artifact with `archive: false`, so a link opens the image in the browser and not a zip. `Web screenshots` does it in a loop with `.github/scripts/upload-screenshots/`, a small package of its own that only this job installs, because `upload-artifact` takes one file at a time; `Dev environment` uses one `upload-artifact` step per file. The links need a GitHub login.
- The comment groups the screenshots as Web desktop, Web phone, Android and iOS, four per row.
- `.github/scripts/pr-report/` holds the code: `collect.mjs` reads the runs of the commit, `render.mjs` builds the markdown, `comments.mjs` posts and deletes. Its tests run with the unit project and use no network.
- Each screenshot is also uploaded as an asset of the `ci-screenshots` prerelease, named `pr-<number>-<commit>-<artifact id>-<file>`, so the comment embeds the image inline. The assets of earlier commits of the same pull request, and every asset older than 30 days, are deleted on each run, and a failed upload leaves the plain link. `contents: write` is granted to the report job only.
- The report only deletes comments written by a bot that carry its marker, and only older ones, so two reports finishing together leave one.
