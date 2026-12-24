export interface RgbaImage {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

const SIGNATURE = [137, 80, 78, 71, 13, 10, 26, 10];
const RGBA_8_BITS = [8, 6, 0, 0, 0];
const ZLIB_HEADER = [0x78, 0x01];
const CHANNELS = 4;
const MAX_STORED_BLOCK = 65_535;
const ADLER_MODULUS = 65_521;
const BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function crcOfByte(byte: number): number {
  let value = byte;
  for (let bit = 0; bit < 8; bit += 1) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value;
}

const CRC_TABLE = new DataView(new ArrayBuffer(256 * 4));
for (let byte = 0; byte < 256; byte += 1) CRC_TABLE.setUint32(byte * 4, crcOfByte(byte));

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE.getUint32(((crc ^ byte) & 0xff) * 4) ^ (crc >>> 8);
  return ~crc >>> 0;
}

function adler32(bytes: Uint8Array): number {
  let low = 1;
  let high = 0;
  for (const byte of bytes) {
    low = (low + byte) % ADLER_MODULUS;
    high = (high + low) % ADLER_MODULUS;
  }
  return high * 65_536 + low;
}

function uint32(value: number): number[] {
  return [value >>> 24, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
}

function concat(parts: readonly ArrayLike<number>[]): Uint8Array {
  const joined = new Uint8Array(parts.reduce((length, part) => length + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
}

function chunk(type: string, body: ArrayLike<number>): Uint8Array {
  const typed = concat([Array.from(type, (letter) => letter.charCodeAt(0)), body]);
  return concat([uint32(body.length), typed, uint32(crc32(typed))]);
}

function unfilteredRows({ data, width, height }: RgbaImage): Uint8Array {
  const stride = width * CHANNELS;
  const rows = new Uint8Array(height * (stride + 1));
  for (let row = 0; row < height; row += 1) {
    rows.set(data.subarray(row * stride, (row + 1) * stride), row * (stride + 1) + 1);
  }
  return rows;
}

function storedZlib(bytes: Uint8Array): Uint8Array {
  const parts: ArrayLike<number>[] = [ZLIB_HEADER];
  for (let start = 0; start < bytes.length; start += MAX_STORED_BLOCK) {
    const block = bytes.subarray(start, start + MAX_STORED_BLOCK);
    const last = start + MAX_STORED_BLOCK >= bytes.length ? 1 : 0;
    const size = block.length;
    parts.push([last, size & 0xff, size >>> 8, ~size & 0xff, (~size >>> 8) & 0xff], block);
  }
  return concat([...parts, uint32(adler32(bytes))]);
}

function base64(bytes: Uint8Array): string {
  const padding = (3 - (bytes.length % 3)) % 3;
  const view = new DataView(concat([bytes, new Uint8Array(padding)]).buffer);
  const groups: string[] = [];
  for (let start = 0; start < view.byteLength; start += 3) {
    const bits = (view.getUint16(start) << 8) | view.getUint8(start + 2);
    groups.push(
      BASE64.charAt(bits >>> 18) +
        BASE64.charAt((bits >>> 12) & 63) +
        BASE64.charAt((bits >>> 6) & 63) +
        BASE64.charAt(bits & 63),
    );
  }
  const encoded = groups.join('');
  return encoded.slice(0, encoded.length - padding) + '='.repeat(padding);
}

export function pngDataUri(image: RgbaImage): string {
  const png = concat([
    SIGNATURE,
    chunk('IHDR', [...uint32(image.width), ...uint32(image.height), ...RGBA_8_BITS]),
    chunk('IDAT', storedZlib(unfilteredRows(image))),
    chunk('IEND', []),
  ]);
  return `data:image/png;base64,${base64(png)}`;
}
