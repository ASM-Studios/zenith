# Weather map

The page `/<lang>/map` of the web app shows the chosen place on an OpenStreetMap background, with its layers and its current weather. The sources and the layer logic live in `packages/core/src/map`, without any browser API, so the web and mobile apps share them. The web part is `apps/web/src/features/map`, the mobile one `apps/mobile/src/features/map`.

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

## Mobile

The Map tab shows the same layers from the same sources, with the choices above. The map stays outside the scrolling panel, so dragging it never fights with scrolling. Its credits sit in a strip at the bottom of the map and cover none of it.

- **Own tile view.** The map is React Native `Image` tiles placed by `map-camera.ts` and `tile-grid.ts`. It needs no native module, so it runs in Expo Go without an API key. `react-native-maps` relies on Google or Apple maps. Leaflet in `react-native-webview` also runs in Expo Go, but it adds a native package, a bundled HTML page and a message bridge, for the same images.
- **User-Agent.** Each request to a tile host names the app, its version and this repository, as the OpenStreetMap policy asks. No `Referer` is set.
- **Cache.** iOS follows the caching headers of the server. On Android, React Native sends `Cache-Control: no-store` with its default image setting, which the policy forbids, so the tiles use `force-cache`: its image cache removes tiles by size, and its documentation gives no expiry rule.
- **Only the visible tiles.** Nothing is loaded around the view or while another tab is open, and a drag or a pinch loads its tiles once, when the fingers lift.
- **Zoom.** The map rests on whole zoom levels, the ones of the web map. A pinch goes to the nearest one.
- **Aurora.** There is no canvas, so `aurora-patch.ts` cuts the visible part of the forecast image and `pngDataUri` writes it as a PNG.
- **Without gestures.** Buttons zoom, move and center the map again, and step through the radar images.
- **Reduced motion.** Nothing moves by itself: no inertia, no zoom animation, no fade. The radar plays only with its button, and stops when the tab or the app is left.
- **Text alternative.** The screen gives the aurora chance of the chosen place and the strongest aurora of each hemisphere. The current weather is not in the mobile app yet.

## Adding a tile host

Declare it in `packages/core/src/map`, allow its exact origin in `apps/web/nginx/security-headers.conf` (a test compares the two), then update `ATTRIBUTIONS.md`, the sources page and the privacy page.
