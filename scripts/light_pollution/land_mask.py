import json

import numpy as np
from rasterio.features import rasterize
from rasterio.transform import from_origin
from scipy.ndimage import binary_dilation

SOUTHERN_LIMIT = -60.0


def read_geometries(paths):
    geometries = []
    for path in paths:
        with open(path, encoding="utf-8") as file:
            geometries.extend(feature["geometry"] for feature in json.load(file)["features"])
    return geometries


def land_mask(grid, geometries, coast_cells):
    cell = 1 / grid.cells_per_degree
    land = rasterize(
        geometries,
        out_shape=(grid.height, grid.width),
        transform=from_origin(grid.west, grid.north, cell, cell),
        all_touched=True,
        dtype="uint8",
    ).astype(bool)
    if coast_cells > 0:
        widened = binary_dilation(grid.pad_longitude(land, coast_cells), iterations=coast_cells)
        land = widened[:, coast_cells : coast_cells + grid.width]
    latitudes = grid.latitude_of_row(np.arange(grid.height))
    return land & (latitudes > SOUTHERN_LIMIT)[:, None]
