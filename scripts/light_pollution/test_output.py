import gzip
import unittest

import numpy as np

from build import build_codes
from core_fixture import CODES, GRID, PATH
from encode import DARK, HEADER, MAGIC, NO_DATA, encode, quantize
from grid import Grid
from land_mask import land_mask


def square(west, south, east, north):
    ring = [[west, south], [east, south], [east, north], [west, north], [west, south]]
    return {"type": "Polygon", "coordinates": [ring]}


WORLD = Grid(north=75.0, west=-180.0, width=360, height=140, factor=240, pixels_per_degree=240)


class LandMaskTest(unittest.TestCase):
    def test_open_sea_has_no_data_and_the_coast_is_kept(self):
        land = land_mask(WORLD, [square(10.2, 40.2, 11.8, 41.8)], coast_cells=1)
        self.assertTrue(land[33, 190])
        self.assertTrue(land[33, 192])
        self.assertFalse(land[33, 200])

    def test_an_island_smaller_than_a_cell_is_kept(self):
        land = land_mask(WORLD, [square(20.40, 10.40, 20.41, 10.41)], coast_cells=0)
        self.assertTrue(land[64, 200])

    def test_the_coast_margin_crosses_the_antimeridian(self):
        land = land_mask(WORLD, [square(179.1, 0.1, 179.9, 0.9)], coast_cells=2)
        self.assertTrue(land[74, 0])

    def test_antarctica_is_removed(self):
        land = land_mask(WORLD, [square(-65.0, -64.5, -55.0, -62.0)], coast_cells=1)
        self.assertFalse(land.any())


class EncodeTest(unittest.TestCase):
    def test_quantization_keeps_sea_dark_sky_and_ratios_apart(self):
        ratios = np.array([5.0, 0.0, 5.0, 0.001, 5000.0])
        land = np.array([False, True, True, True, True])
        codes = quantize(ratios, land)
        self.assertEqual(list(codes[:2]), [NO_DATA, DARK])
        decoded = 0.001 * (1000.0 / 0.001) ** ((int(codes[2]) - 2) / 253)
        self.assertAlmostEqual(decoded, 5.0, delta=0.15)
        self.assertEqual(list(codes[3:]), [2, 255])

    def test_the_file_starts_with_the_grid_description(self):
        grid = Grid(north=75.0, west=-180.0, width=3, height=2)
        codes = np.arange(6, dtype=np.uint8).reshape(2, 3)
        content = gzip.decompress(encode(grid, codes))
        header = HEADER.unpack_from(content)
        self.assertEqual(header[:7], (MAGIC, 1, 30, 3, 2, 75.0, -180.0))
        self.assertAlmostEqual(header[7], 0.001, places=9)
        self.assertEqual(content[HEADER.size :], bytes(range(6)))

    def test_the_fixture_of_the_core_reader_matches_the_encoder(self):
        self.assertEqual(gzip.decompress(PATH.read_bytes()), gzip.decompress(encode(GRID, CODES)))


class BuildTest(unittest.TestCase):
    def test_bands_without_land_are_not_computed(self):
        grid = Grid(north=1.0, west=0.0, width=8, height=8)
        land = np.zeros((8, 8), dtype=bool)
        land[0, 0] = True
        reads = []

        def read_rows(start, stop):
            reads.append((start, stop))
            return np.zeros((stop - start, 64), dtype=np.float32)

        codes = build_codes(grid, read_rows, land, band_rows=4, report=lambda message: None)
        self.assertEqual(len(reads), 1)
        self.assertEqual(codes[0, 0], DARK)
        self.assertEqual(int(codes.sum()), DARK)


if __name__ == "__main__":
    unittest.main()
