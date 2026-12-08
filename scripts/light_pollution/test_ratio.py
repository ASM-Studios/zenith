import math
import unittest

import numpy as np

from convolve import CALIBRATION, ratio_band
from grid import Grid
from kernel import weight
from radiance import REFERENCE_CELL_KM


def small_grid(latitude, width=48, height=48):
    return Grid(north=latitude + height / 60, west=0.0, width=width, height=height)


def reader(pixels):
    return lambda start, stop: pixels[start:stop]


def native_pixels(grid, lights):
    pixels = np.zeros((grid.height * grid.factor, grid.width * grid.factor), dtype=np.float32)
    for (row, column), radiance in lights.items():
        pixels[row, column] = radiance
    return pixels


def brute_force(grid, lights, cell_row, cell_column):
    target_row = (cell_row + 0.5) * grid.factor
    target_column = (cell_column + 0.5) * grid.factor
    target_latitude = grid.north - target_row / grid.pixels_per_degree
    total = 0.0
    for (row, column), radiance in lights.items():
        latitude = grid.latitude_of_pixel_row(row)
        pixel_side = grid.pixel_km
        area = pixel_side**2 * math.cos(math.radians(latitude))
        south = (row + 0.5 - target_row) * pixel_side
        columns = column + 0.5 - target_column
        if grid.wraps:
            span = grid.width * grid.factor
            columns = (columns + span / 2) % span - span / 2
        east = columns * pixel_side * math.cos(math.radians(target_latitude))
        total += radiance * area / REFERENCE_CELL_KM**2 * float(weight(math.hypot(south, east)))
    return total / CALIBRATION


class RatioBandTest(unittest.TestCase):
    def assert_matches_brute_force(self, grid, lights, row, column, tolerance):
        ratios = ratio_band(grid, reader(native_pixels(grid, lights)), 0, grid.height)
        expected = brute_force(grid, lights, row, column)
        self.assertGreater(expected, 0)
        self.assertAlmostEqual(ratios[row, column] / expected, 1.0, delta=tolerance)

    def test_a_light_in_a_cell_corner_near_the_site_matches_the_native_sum(self):
        for latitude in (0.0, 45.0, 70.0):
            for light in ((192, 192), (199, 207), (220, 150), (20, 370)):
                with self.subTest(latitude=latitude, light=light):
                    self.assert_matches_brute_force(small_grid(latitude), {light: 500.0}, 24, 24, 0.02)

    def test_longitude_wraps_at_the_antimeridian(self):
        grid = Grid(north=1.0, west=-180.0, width=1440, height=8, factor=60, pixels_per_degree=240)
        self.assertTrue(grid.wraps)
        self.assert_matches_brute_force(grid, {(250, 86399): 1000.0}, 4, 0, 0.05)

    def test_the_same_radiance_counts_less_where_pixels_cover_less_ground(self):
        ratios = []
        for latitude in (0.0, 60.0):
            grid = small_grid(latitude)
            pixels = native_pixels(grid, {(150, 196): 500.0})
            ratios.append(ratio_band(grid, reader(pixels), 0, grid.height)[24, 24])
        self.assertAlmostEqual(ratios[1] / ratios[0], 0.5, delta=0.03)

    def test_negative_and_missing_radiance_add_no_light(self):
        grid = small_grid(45.0)
        pixels = native_pixels(grid, {(192, 192): -50.0, (100, 100): float("nan")})
        self.assertEqual(ratio_band(grid, reader(pixels), 0, grid.height).max(), 0.0)

    def test_a_band_reads_the_lights_of_its_neighbours(self):
        grid = small_grid(45.0)
        pixels = native_pixels(grid, {(300, 192): 500.0})
        whole = ratio_band(grid, reader(pixels), 0, grid.height)
        top = ratio_band(grid, reader(pixels), 0, 12)
        np.testing.assert_allclose(top[6], whole[6], rtol=0.05)


if __name__ == "__main__":
    unittest.main()
