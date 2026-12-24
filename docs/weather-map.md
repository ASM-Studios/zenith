# Weather map

The page `/<lang>/map` of the web app shows the chosen place on an OpenStreetMap background, with its layers and its current weather. The sources and the layer logic live in `packages/core/src/map`, without any browser API, so the mobile app can reuse them. The web part is `apps/web/src/features/map`.

| Layer | Source | Images | On at opening |
| --- | --- | --- | --- |
| Background | `tile.openstreetmap.org` | zoom 2 to 10 | always |
| Rain radar | RainViewer | last two hours, one image every 20 minutes, animated | yes |
| Clouds | EUMETSAT, Meteosat infrared 10.5 μm | latest image, between 70° south and north, west and east | no |
| Aurora | `GET /api/space-weather/aurora/oval` | latest OVATION forecast | no |

Licences and credits are in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md). Each credit is on the map while its layer is shown, and the OpenStreetMap one always is.

## Choices

- **Library.** Leaflet: BSD-2-Clause, no dependency, keyboard control built in, and no worker or inline style, so the Content Security Policy stays strict. It loads with the page, not with the main bundle.
- **Direct requests.** The browser calls the tile hosts itself. They see the IP address and the area shown, which the privacy page says. A host is only called while its layer is on.
- **Request limit.** RainViewer allows 100 requests per address per minute. The radar uses 512 pixel tiles, 7 images instead of 13, one image at a time, and moving the map pauses the animation. Tiles are never requested above zoom 7.
- **Cloud time.** The latest image time is read from the capabilities of the layer, and each tile asks for that exact time, so the time shown is the time of the image.
- **Aurora.** The points of the oval are redrawn in Web Mercator by `auroraMercatorImage`. The globe uses a plain latitude and longitude texture, which would be misplaced on this map.
- **Reduced motion.** The zoom animation is off with `prefers-reduced-motion`.
- **No automatic motion.** The radar animation only starts with its button, and stops when the tab is hidden.
- **Failures.** A layer that cannot load shows a message, and the rest of the page keeps working.
- **Text alternative.** The page gives the current weather and the aurora chance of the chosen place as text.

## Adding a tile host

Declare it in `packages/core/src/map`, allow its exact origin in `apps/web/nginx/security-headers.conf` (a test compares the two), then update `ATTRIBUTIONS.md`, the sources page and the privacy page.
