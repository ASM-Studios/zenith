import math

import numpy as np

RADIUS_KM = 300.0
MIN_DISTANCE_KM = 1.0


def weight(distance_km):
    distance = np.maximum(distance_km, MIN_DISTANCE_KM)
    exponent = 2.3 * (distance / 350.0) ** 0.28
    return np.where(distance <= RADIUS_KM, distance**-exponent, 0.0)


def reach(grid, latitude):
    cell_km = grid.factor * grid.pixel_km
    rows = math.ceil(RADIUS_KM / cell_km) + 1
    columns = math.ceil(RADIUS_KM / (cell_km * math.cos(math.radians(latitude)))) + 1
    return rows, columns


def pixel_distances(grid, cells, sub_pixel):
    offsets = np.arange(cells, -cells - 1, -1) * grid.factor + sub_pixel + 0.5 - grid.factor / 2
    return offsets * grid.pixel_km


def convolution_kernel(grid, latitude, sub_row, sub_column):
    rows, columns = reach(grid, latitude)
    south = pixel_distances(grid, rows, sub_row)
    east = pixel_distances(grid, columns, sub_column) * math.cos(math.radians(latitude))
    return weight(np.hypot(south[:, None], east[None, :]))
