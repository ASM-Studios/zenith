const MAGIC = 'ZALR';
const VERSION = 1;
const HEADER_BYTES = 40;

export interface LightPollutionGrid {
  cellsPerDegree: number;
  width: number;
  height: number;
  north: number;
  west: number;
  minRatio: number;
  maxRatio: number;
  codes: Uint8Array;
}

export function decodeLightPollutionGrid(bytes: Uint8Array): LightPollutionGrid {
  if (bytes.length < HEADER_BYTES || String.fromCharCode(...bytes.subarray(0, 4)) !== MAGIC) {
    throw new Error('light pollution grid: not a grid file');
  }
  const header = new DataView(bytes.buffer, bytes.byteOffset, HEADER_BYTES);
  const version = header.getUint16(4, true);
  if (version !== VERSION) {
    throw new Error(`light pollution grid: unsupported version ${version}`);
  }
  const width = header.getUint32(8, true);
  const height = header.getUint32(12, true);
  const codes = bytes.subarray(HEADER_BYTES);
  if (codes.length !== width * height) {
    throw new Error(`light pollution grid: expected ${width * height} cells, found ${codes.length}`);
  }
  return {
    cellsPerDegree: header.getUint16(6, true),
    width,
    height,
    north: header.getFloat64(16, true),
    west: header.getFloat64(24, true),
    minRatio: header.getFloat32(32, true),
    maxRatio: header.getFloat32(36, true),
    codes,
  };
}
