import { crc32, inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { pngDataUri, type RgbaImage } from './png-data-uri.ts';

function decode(uri: string) {
  const [header, body = ''] = uri.split(',');
  const png = Buffer.from(body, 'base64');
  const chunks = new Map<string, Buffer>();
  let offset = 8;
  while (offset < png.length) {
    const length = png.readUInt32BE(offset);
    const typed = png.subarray(offset + 4, offset + 8 + length);
    expect(png.readUInt32BE(offset + 8 + length)).toBe(crc32(typed));
    chunks.set(typed.subarray(0, 4).toString('latin1'), typed.subarray(4));
    offset += 12 + length;
  }
  return { header, base64: body, signature: png.subarray(0, 8), chunks };
}

function image(width: number, height: number): RgbaImage {
  return {
    data: Uint8ClampedArray.from({ length: width * height * 4 }, (_, index) => (index * 7) % 256),
    width,
    height,
  };
}

describe('pngDataUri', () => {
  it.each([
    [1, 1],
    [2, 3],
    [150, 200],
  ])('writes a %i by %i image that a zlib decoder reads back unchanged', (width, height) => {
    const source = image(width, height);

    const { header, signature, chunks } = decode(pngDataUri(source));

    expect(header).toBe('data:image/png;base64');
    expect(signature.toString('latin1')).toBe('\x89PNG\r\n\x1a\n');
    expect([...chunks.keys()]).toEqual(['IHDR', 'IDAT', 'IEND']);
    expect(chunks.get('IHDR')?.readUInt32BE(0)).toBe(width);
    expect(chunks.get('IHDR')?.readUInt32BE(4)).toBe(height);
    const rows = inflateSync(chunks.get('IDAT') ?? Buffer.alloc(0));
    const stride = width * 4;
    for (let row = 0; row < height; row += 1) {
      const start = row * (stride + 1);
      expect(rows[start]).toBe(0);
      expect([...rows.subarray(start + 1, start + 1 + stride)]).toEqual([
        ...source.data.subarray(row * stride, (row + 1) * stride),
      ]);
    }
  });

  it('pads the base64 text the way the standard encoder does', () => {
    for (const width of [1, 2, 3]) {
      const { base64 } = decode(pngDataUri(image(width, 1)));
      expect(base64).toBe(Buffer.from(base64, 'base64').toString('base64'));
    }
  });
});
