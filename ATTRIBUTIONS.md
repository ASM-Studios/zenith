# Attributions

Zenith is released under the GPL-3.0 (see [LICENSE](LICENSE)). The data, models and libraries below keep their own licences. Each entry gives the licence, the source and the wording to show in the apps. Scientific references are in [docs/literature_references.md](docs/literature_references.md).

## Weather providers

The API returns the attribution of each provider with its data (`ProviderAttribution`, see [docs/weather-providers.md](docs/weather-providers.md)). Every data screen shows it.

### Open-Meteo

- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Source: https://open-meteo.com
- Terms: https://open-meteo.com/en/terms (the free API is for non-commercial use)
- Attribution: `Weather data by Open-Meteo.com`

### MET Norway

- Licence: [NLOD 2.0](https://data.norge.no/nlod/en/2.0) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Source: https://api.met.no
- Terms: https://api.met.no/doc/TermsOfService (identifying `User-Agent` required, no more than the documented request rate)
- Attribution: `Data from MET Norway`
- Data: Locationforecast, served by `met-norway`, and MetAlerts, served by `met-norway-alerts`

### Meteo-France

- Licence: [Licence Ouverte Etalab 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/)
- Source: https://portail-api.meteofrance.fr
- Attribution: `Source: Meteo-France`, with the date of the last update when the data is modified
- Data: vigilance map (DPVigilance), served by the provider `meteo-france-vigilance`

### MeteoAlarm (EUMETNET)

- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Source: https://meteoalarm.org, feeds at https://feeds.meteoalarm.org
- Attribution: `MeteoAlarm, data provided by EUMETNET members`
- Data: warnings of the European national weather services, served by the provider `meteoalarm`
- Zones: EMMA_ID outlines and code aliases from the MeteoAlarm geocode files, https://gitlab.com/meteoalarm-pm-group/documents, simplified by `scripts/emma_zones.py`

## Space weather

### NOAA Space Weather Prediction Center

- Licence: US Government work, public domain (no copyright)
- Source: https://www.swpc.noaa.gov (planetary K-index, OVATION Prime aurora forecast, solar wind, solar flares)
- Terms: https://www.weather.gov/disclaimer
- Attribution: `Source: NOAA Space Weather Prediction Center`. Credit is requested, not required.

## Maps and geocoding

### OpenStreetMap

- Licence: [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)
- Source: https://www.openstreetmap.org
- Terms: https://www.openstreetmap.org/copyright and the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
- Attribution: `© OpenStreetMap contributors`, linked to the copyright page, visible on every map
- Use: the web and mobile apps load the standard tiles of `tile.openstreetmap.org` directly, only for the area on screen. The policy asks for the exact tile address, a visible credit, a valid `Referer` from a website or a `User-Agent` naming the app from a mobile app, normal HTTP caching and no bulk download or offline copy. It gives no guarantee and can block a site with heavy traffic: a large instance should run its own tiles.

### RainViewer

- Licence: no open licence. "The API is free for personal or educational use", extended by its FAQ to "small-scale community use". A commercial or high-volume instance needs an agreement with RainViewer, or must remove the radar layer.
- Source: https://www.rainviewer.com
- Terms: https://www.rainviewer.com/api.html, limits at https://www.rainviewer.com/api/transition-faq.html (since January 2026: past two hours only, zoom 7 at most, one color scheme, 100 requests per address per minute)
- Attribution: `Weather data by RainViewer`, linked to https://www.rainviewer.com, required
- Use: precipitation radar layer of the map

### EUMETSAT

- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [data policy](https://www-cdn.eumetsat.int/files/2026-01/45173%20-%20Data_Policy.pdf) grants it to the "Core" products (article 5.1), which include the Advanced Image Products of the FCI instrument (article 4), defined as "visualisations of individual channels (e.g. used in Web Map Services)" (annex II).
- Source: https://view.eumetsat.int, layer `mtg_fd:ir105_hrfi` (Meteosat Third Generation, infrared 10.5 μm)
- Attribution: `Contains modified EUMETSAT Meteosat data <year>` (article 6.3), with the year of the image
- Use: cloud layer of the map, drawn partly transparent

### Natural Earth

- Licence: public domain
- Source: https://www.naturalearthdata.com, 1:110m land, packaged as TopoJSON by [world-atlas](https://github.com/topojson/world-atlas) (ISC)
- Attribution: `Made with Natural Earth`. Courtesy credit, not required.

### Department outlines (IGN Admin Express)

- Licence: [Licence Ouverte 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/)
- Source: IGN Admin Express COG 2018, simplified by https://github.com/gregoiredavid/france-geojson
- Attribution: `Source: IGN Admin Express`
- Use: places a point in a French department for vigilance alerts

### Country outlines (Natural Earth)

- Licence: public domain
- Source: Natural Earth 1:50m Admin 0 countries, https://www.naturalearthdata.com
- Attribution: `Made with Natural Earth`. Credit is requested, not required.
- Use: coverage boxes of the alert providers, built by `scripts/country_boxes.py`

## Sky data

### Yale Bright Star Catalogue, 5th revised edition (BSC5)

- Licence: public domain
- Source: Hoffleit, D. & Warren, W. H. Jr. (1991), distributed by CDS VizieR as catalogue V/50 (https://cdsarc.cds.unistra.fr/viz-bin/cat/V/50)
- Attribution: `Star data: Yale Bright Star Catalogue, 5th revised edition (Hoffleit & Warren, 1991)`. Courtesy credit, not required.

### Constellation lines (dcf21)

- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Source: Dominic Ford, constellation stick figures, https://github.com/dcf21/constellation-stick-figures
- Attribution: `Constellation lines: Dominic Ford (dcf21), CC BY 4.0`, with a note when the lines are modified
- Licence note: the README grants CC BY 4.0 and the data file header carries GPL-3; both are compatible with Zenith.
- Modifications: `scripts/sky_catalog.py` maps the Hipparcos numbers to BSC5 HR numbers through the HD-DM-GC-HR-HIP-Bayer-Flamsteed cross index (VizieR IV/27A), merges Serpens Caput and Cauda, and drops the segments whose endpoints are not in BSC5. The result is `packages/core/src/constellations/data/constellation-lines.json`.

## Light pollution

### VIIRS nighttime lights (EOG)

- Licence: [CC BY 4.0](https://eogdata.mines.edu/files/EOG_products_CC_License.pdf)
- Source: Elvidge, C. D., Zhizhin, M., Ghosh, T., Hsu, F.-C. & Taneja, J. (2021). Annual time series of global VIIRS nighttime lights derived from monthly averages: 2012 to 2019. *Remote Sensing, 13*(5), 922. https://doi.org/10.3390/rs13050922
- Product page: https://eogdata.mines.edu/products/vnl/
- Attribution: `Nighttime lights: Earth Observation Group, Colorado School of Mines (Elvidge et al., 2021), CC BY 4.0`, shown on the Sources screen
- Notice required by EOG: `This product was made utilizing VIIRS Nighttime Lights (VNL) data produced by the Earth Observation Group, Payne Institute for Public Policy, Colorado School of Mines.` Short form where space is tight: `Source: EOG, Colorado School of Mines.`
- Changes: the light pollution grid is derived from this data (weighted by pixel area, convolved with the skyglow model, resampled, quantized and masked to land, see [docs/light-pollution.md](docs/light-pollution.md))

### Skyglow model (Duriscoe et al. 2018)

- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Source: Duriscoe, D. M., Anderson, S. J., Luginbuhl, C. B. & Baugh, K. E. (2018). A simplified model of all-sky artificial sky glow derived from VIIRS Day/Night band data. *Journal of Quantitative Spectroscopy and Radiative Transfer, 214*, 133-145. https://doi.org/10.1016/j.jqsrt.2018.04.028
- Attribution: `Skyglow model: Duriscoe et al. (2018), CC BY 4.0`. The equations are reimplemented in `scripts/light_pollution`, not copied.

### Natural Earth land polygons

- Licence: public domain
- Source: https://www.naturalearthdata.com, used to keep only land and coasts in the light pollution grid
- Attribution: `Made with Natural Earth`. Courtesy credit, not required.

## Software

| Library | Licence | Use |
| --- | --- | --- |
| [Astronomy Engine](https://github.com/cosinekitty/astronomy) | MIT | Sun, Moon and planet positions |
| [aacgmv2](https://github.com/aburrell/aacgmv2) | MIT | Geographic to AACGM coordinates for OVATION |
| [three.js](https://github.com/mrdoob/three.js) | MIT | Interactive Earth globe |
| [Leaflet](https://github.com/Leaflet/Leaflet) | BSD-2-Clause | Weather map |
| [world-atlas](https://github.com/topojson/world-atlas) | ISC | Natural Earth land outlines as TopoJSON |
| [topojson-client](https://github.com/topojson/topojson-client) | ISC | TopoJSON to line geometry |

The licences of the npm dependencies are those of each package.
