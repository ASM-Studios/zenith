from scipy import fft

from kernel import convolution_kernel, reach
from radiance import source_block

CALIBRATION = 562.72


def ratio_band(grid, read_rows, first_row, rows):
    latitude = grid.latitude_of_row(first_row + (rows - 1) / 2)
    margin_rows, margin_columns = reach(grid, latitude)
    block = source_block(grid, read_rows, first_row, rows, margin_rows, margin_columns)
    cells = (rows + 2 * margin_rows, grid.width + 2 * margin_columns)
    size = [fft.next_fast_len(length, real=True) for length in cells]
    total = 0
    for sub_row in range(grid.factor):
        for sub_column in range(grid.factor):
            plane = block[sub_row :: grid.factor, sub_column :: grid.factor].astype(float)
            kernel = convolution_kernel(grid, latitude, sub_row, sub_column)
            total += fft.rfft2(plane, size, workers=-1) * fft.rfft2(kernel, size, workers=-1)
    summed = fft.irfft2(total, size, workers=-1)
    top, left = 2 * margin_rows, 2 * margin_columns
    inside = summed[top : top + rows, left : left + grid.width]
    return inside.clip(min=0.0) / CALIBRATION
