# Weather map

The page `/<lang>/map` of the web app shows the chosen place on an OpenStreetMap background, with its current weather. The source of the map lives in `packages/core/src/map`, without any browser API, so the mobile app can reuse it. The web part is `apps/web/src/features/map`.

| Layer | Source | Images | On at opening |
| --- | --- | --- | --- |
| Background | `tile.openstreetmap.org` | zoom 2 to 10 | always |

Licences and credits are in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md). Each credit is on the map while its layer is shown, and the OpenStreetMap one always is.

## Choices

- **Library.** Leaflet: BSD-2-Clause, no dependency, keyboard control built in, and no worker or inline style, so the Content Security Policy stays strict. It loads with the page, not with the main bundle.
- **Direct requests.** The browser calls the tile host itself. It sees the IP address and the area shown, which the privacy page says.
- **Reduced motion.** The zoom animation is off with `prefers-reduced-motion`.
- **Failures.** A background map that cannot load shows a message, and the rest of the page keeps working.
- **Text alternative.** The page gives the current weather of the chosen place as text.

## Adding a tile host

Declare it in `packages/core/src/map`, allow its exact origin in `apps/web/nginx/security-headers.conf` (a test compares the two), then update `ATTRIBUTIONS.md`, the sources page and the privacy page.
