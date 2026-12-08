from pathlib import Path

import numpy as np

from encode import encode
from grid import Grid

PATH = Path(__file__).resolve().parents[2] / "packages/core/src/light-pollution/fixtures/grid.bin.gz"
GRID = Grid(north=1.0, west=179.95, width=3, height=2)
CODES = np.array([[0, 1, 128], [2, 255, 0]], dtype=np.uint8)

if __name__ == "__main__":
    PATH.write_bytes(encode(GRID, CODES))
