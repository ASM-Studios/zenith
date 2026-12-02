import { crc32, deflateRawSync } from 'node:zlib';

const fields = (values: [number, number][]) => {
  const buffer = Buffer.alloc(values.reduce((sum, [, size]) => sum + size, 0));
  let offset = 0;
  for (const [value, size] of values) {
    if (size === 4) buffer.writeUInt32LE(value, offset);
    else buffer.writeUInt16LE(value, offset);
    offset += size;
  }
  return buffer;
};

export function buildZip(name: string, content: string, method: 0 | 8 = 8) {
  const raw = Buffer.from(content);
  const data = method === 8 ? deflateRawSync(raw) : raw;
  const fileName = Buffer.from(name);
  const shared: [number, number][] = [
    [method, 2],
    [0, 2],
    [0, 2],
    [crc32(raw), 4],
    [data.length, 4],
    [raw.length, 4],
    [fileName.length, 2],
    [0, 2],
  ];
  const local = Buffer.concat([fields([[0x04034b50, 4], [20, 2], [0, 2], ...shared]), fileName, data]);
  const directory = Buffer.concat([
    fields([[0x02014b50, 4], [20, 2], [20, 2], [0, 2], ...shared, [0, 2], [0, 2], [0, 2], [0, 4], [0, 4]]),
    fileName,
  ]);
  const end = fields([
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [1, 2],
    [1, 2],
    [directory.length, 4],
    [local.length, 4],
    [0, 2],
  ]);
  return Buffer.concat([local, directory, end]);
}
