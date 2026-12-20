# Design tokens

The Penpot "Mobile app" file holds the tokens (sets `core`, `light`, `dark`). `packages/design/tokens.json` is the committed snapshot of them, and two files are generated from it:

- `apps/web/src/styles/tokens.css`: CSS variables, dark values under `prefers-color-scheme`.
- `apps/mobile/src/theme/tokens.ts`: `lightColors`, `darkColors`, `spacing` and `radius`; `palette.ts` reads them.

## Refresh after a design change

1. Dump the token sets from Penpot into `packages/design/tokens.json` (`penpot.library.local.tokens.sets`: colour names without the `color.` prefix, lowercase hex, spacing and radius as numbers).
2. Run `npm run design:sync` and commit the three files together.

`npm run design:sync -- --check` fails when a generated file is stale, and a test does the same in CI, so a hand edit of a generated file is caught.
