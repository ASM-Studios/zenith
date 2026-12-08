import gzip
import struct

import numpy as np

MAGIC = b"ZALR"
VERSION = 1
HEADER = struct.Struct("<4sHHIIddff")
NO_DATA = 0
DARK = 1
FIRST_LEVEL = 2
LAST_LEVEL = 255
MIN_RATIO = 0.001
MAX_RATIO = 1000.0


def quantize(ratios, land):
    steps = LAST_LEVEL - FIRST_LEVEL
    scale = np.log(np.maximum(ratios, MIN_RATIO) / MIN_RATIO) / np.log(MAX_RATIO / MIN_RATIO)
    codes = FIRST_LEVEL + np.rint(np.minimum(scale, 1.0) * steps)
    codes = np.where(ratios < MIN_RATIO, DARK, codes)
    return np.where(land, codes, NO_DATA).astype(np.uint8)


def encode(grid, codes):
    header = HEADER.pack(
        MAGIC, VERSION, grid.cells_per_degree, grid.width, grid.height, grid.north, grid.west, MIN_RATIO, MAX_RATIO
    )
    return gzip.compress(header + codes.tobytes(), compresslevel=9, mtime=0)
