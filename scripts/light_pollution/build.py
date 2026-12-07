import argparse
from pathlib import Path

import numpy as np
import rasterio
from rasterio.windows import Window

from convolve import ratio_band
from encode import encode, quantize
from grid import Grid
from land_mask import land_mask, read_geometries

DEFAULT_OUTPUT = Path(__file__).resolve().parents[2] / "data" / "light-pollution" / "alr.bin.gz"


def grid_of(dataset, factor):
    pixels_per_degree = round(1 / dataset.transform.a)
    if pixels_per_degree % factor:
        raise SystemExit(f"factor {factor} does not divide {pixels_per_degree} pixels per degree")
    return Grid(
        north=dataset.transform.f,
        west=dataset.transform.c,
        width=dataset.width // factor,
        height=dataset.height // factor,
        factor=factor,
        pixels_per_degree=pixels_per_degree,
    )


def build_codes(grid, read_rows, land, band_rows, report=print):
    codes = np.zeros((grid.height, grid.width), dtype=np.uint8)
    for first in range(0, grid.height, band_rows):
        rows = min(band_rows, grid.height - first)
        band_land = land[first : first + rows]
        if band_land.any():
            codes[first : first + rows] = quantize(ratio_band(grid, read_rows, first, rows), band_land)
        report(f"{first + rows}/{grid.height} rows")
    return codes


def main():
    parser = argparse.ArgumentParser(description="Precompute the all-sky light pollution ratio grid")
    parser.add_argument("radiance", help="VNL annual average_masked GeoTIFF, unzipped")
    parser.add_argument("--land", nargs="+", required=True, help="land polygons as GeoJSON")
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--factor", type=int, default=Grid.factor, help="native pixels per output cell side")
    parser.add_argument("--coast-cells", type=int, default=5)
    args = parser.parse_args()

    with rasterio.open(args.radiance) as dataset:
        grid = grid_of(dataset, args.factor)

        def read_rows(start, stop):
            return dataset.read(1, window=Window(0, start, dataset.width, stop - start))

        land = land_mask(grid, read_geometries(args.land), args.coast_cells)
        codes = build_codes(grid, read_rows, land, band_rows=grid.cells_per_degree)

    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_bytes(encode(grid, codes))
    print(f"{args.output}: {args.output.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
