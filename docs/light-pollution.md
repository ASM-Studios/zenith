# Light pollution grid

The all-sky light-pollution ratio (ALR) of [night_sky_index.md](night_sky_index.md) is computed once, by `scripts/light_pollution/`, into a grid the application only has to look up.

## Committed grid

`data/light-pollution/alr.bin.gz` is built from `VNL_npp_2025_global_vcmslcfg_v2_c202604011200.average_masked` with the default options. `packages/core` decodes it and `GET /api/sky/light-pollution?latitude=&longitude=` serves it. A new year replaces the file, and git keeps every version.

## Inputs

| Input | Where | Licence |
| --- | --- | --- |
| VNL V2 annual `average_masked` GeoTIFF, latest year | https://eogdata.mines.edu/nighttime_light/annual/v22/ (free account, download in a browser) | CC BY 4.0 |
| `ne_10m_land.geojson` and `ne_10m_minor_islands.geojson` | https://github.com/nvkelso/natural-earth-vector/tree/master/geojson | public domain |

Unzip the GeoTIFF first (`gunzip`), it takes about 10 GB.

## Run

Python 3.12 or newer. The rasterio wheel needs the system library `libexpat`, absent from slim container images.

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r scripts/requirements.txt
python3 scripts/light_pollution/build.py <average_masked.tif> --land <ne_10m_land.geojson> <ne_10m_minor_islands.geojson>
```

On NixOS, where the pip wheels do not load, run the last command inside:

```bash
nix-shell -p 'python3.withPackages (p: with p; [ numpy scipy rasterio ])'
```

The output is `data/light-pollution/alr.bin.gz`. A worldwide run uses about 2 GB of memory, takes about 6 minutes on 16 cores and writes about 6 MB.

Options: `--factor` is the number of native pixels per cell side (8 gives 2 arc-minutes, 12 gives 3), `--coast-cells` is the width of the sea margin kept around land, `--output` is the destination.

Tests (not part of CI): `python3 -m unittest discover -s scripts/light_pollution`.

## Computation

For the centre of each land cell, over the native pixels `i` within 300 km:

```text
ALR = (1 / 562.72) * Σ r_i * (A_i / A_ref) * d_i^(-α_LP(d_i))
α_LP(d) = 2.3 * (d / 350)^0.28
```

- `d_i` is in km, at least 1 km.
- `A_i` is the ground area of the native 15 arc-second pixel, `A_ref` is (450 m)². Duriscoe et al. reproject the radiance to an equal-area grid before summing, "so each cell is equally represented", and publish maps at 450 m. Without this weight a pixel at 60° latitude would count twice as much as its ground area. Taking 450 m as the reference cell is our reading of the paper.
- Negative, missing and infinite radiance counts as zero.
- The sum is an FFT convolution on native pixels, in bands of one degree of latitude, each band using the east-west distance of its middle latitude. Longitude wraps at 180°.
- Land cells are chosen after the sum, so lights at sea still brighten the coast.

## Check against measurements

The grid built from the 2025 VNL file was compared at the 24 field sites of Table 1 of Duriscoe et al. (2018). Grid value over measured ALR: median 1.25, half of the sites between 1.15 and 1.45, all between 1.03 and 1.75 except San Joaquin Ridge, the darkest site (0.43 for 0.15 measured). The measurements date from 2013 to 2017 and the lights from 2025, and the sites are all in the south-western and central United States.

## File format

A gzip stream of a 40-byte little-endian header followed by `width * height` bytes, row by row from north to south, each row from west to east.

| Offset | Type | Field |
| --- | --- | --- |
| 0 | 4 bytes | `ZALR` |
| 4 | uint16 | version, 1 |
| 6 | uint16 | cells per degree |
| 8 | uint32 | width |
| 12 | uint32 | height |
| 16 | float64 | latitude of the north edge |
| 24 | float64 | longitude of the west edge |
| 32 | float32 | `min`, 0.001 |
| 36 | float32 | `max`, 1000 |

| Byte | Meaning |
| --- | --- |
| 0 | no data (open sea, south of 60° S) |
| 1 | ALR below `min`, read as 0 |
| 2 to 255 | `min * (max / min)^((byte - 2) / 253)` |

The rounding error of a byte is under 3 %.

## Limits

- The VNL grid covers 75° N to 65° S: Svalbard, north Greenland and the Russian Arctic islands above 75° N have no data. Antarctica is left out.
- A cell holds the value at its centre, a few kilometres from the site at most. Inside cities the ratio changes faster than that.
- Distances are flat, not great circles. Against the great circle, the weight of one light is off by at most 3 % at 100 km and 9 % at 300 km at 60° latitude, 14 % at 300 km at 70°. Averaged over all directions the error stays under 4 %.
- The limits of the model itself are in [night_sky_index.md](night_sky_index.md#known-limits).

## Licence of the grid

The grid is a modified product of the VNL data, distributed under CC BY 4.0. The notice EOG requires and the list of changes are in [ATTRIBUTIONS.md](../ATTRIBUTIONS.md#light-pollution). Terms: https://eogdata.mines.edu/files/EOG_products_CC_License.pdf.
