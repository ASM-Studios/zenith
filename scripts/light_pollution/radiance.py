import numpy as np

REFERENCE_CELL_KM = 0.45


def area_weights(grid, first_row, count):
    latitudes = grid.latitude_of_pixel_row(np.arange(first_row, first_row + count))
    return grid.pixel_km**2 * np.cos(np.radians(latitudes)) / REFERENCE_CELL_KM**2


def source_block(grid, read_rows, first_cell_row, cell_rows, margin_rows, margin_columns):
    first = (first_cell_row - margin_rows) * grid.factor
    count = (cell_rows + 2 * margin_rows) * grid.factor
    block = np.zeros((count, grid.width * grid.factor), dtype=np.float32)
    start = max(first, 0)
    stop = min(first + count, grid.height * grid.factor)
    if start < stop:
        radiance = np.nan_to_num(read_rows(start, stop)[:, : block.shape[1]], nan=0.0, posinf=0.0, neginf=0.0)
        weights = area_weights(grid, start, stop - start).astype(np.float32)
        block[start - first : stop - first] = np.maximum(radiance, 0.0) * weights[:, None]
    return grid.pad_longitude(block, margin_columns * grid.factor)
