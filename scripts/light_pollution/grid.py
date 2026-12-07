import math
from dataclasses import dataclass

import numpy as np

KM_PER_DEGREE = 6371.0088 * math.pi / 180


@dataclass(frozen=True)
class Grid:
    north: float
    west: float
    width: int
    height: int
    factor: int = 8
    pixels_per_degree: int = 240

    @property
    def cells_per_degree(self):
        return self.pixels_per_degree // self.factor

    @property
    def pixel_km(self):
        return KM_PER_DEGREE / self.pixels_per_degree

    @property
    def wraps(self):
        return self.width == 360 * self.cells_per_degree

    def latitude_of_row(self, row):
        return self.north - (row + 0.5) / self.cells_per_degree

    def latitude_of_pixel_row(self, row):
        return self.north - (row + 0.5) / self.pixels_per_degree

    def pad_longitude(self, array, columns):
        return np.pad(array, ((0, 0), (columns, columns)), mode="wrap" if self.wraps else "constant")
