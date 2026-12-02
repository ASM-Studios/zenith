import { inflateRawSync } from 'node:zlib';

const endOfDirectory = 0x06054b50;
const centralEntry = 0x02014b50;
const localEntry = 0x04034b50;
const stored = 0;
const deflated = 8;

export function readFirstZipEntry(archive: Buffer): Buffer {
  const end = archive.lastIndexOf(Buffer.from(new Uint32Array([endOfDirectory]).buffer));
  if (end < 0) throw new Error('Not a zip archive');

  const central = archive.readUInt32LE(end + 16);
  if (archive.readUInt32LE(central) !== centralEntry) throw new Error('Corrupt zip directory');

  const method = archive.readUInt16LE(central + 10);
  const compressedSize = archive.readUInt32LE(central + 20);
  const local = archive.readUInt32LE(central + 42);
  if (archive.readUInt32LE(local) !== localEntry) throw new Error('Corrupt zip entry');

  const start = local + 30 + archive.readUInt16LE(local + 26) + archive.readUInt16LE(local + 28);
  const data = archive.subarray(start, start + compressedSize);
  if (method === stored) return data;
  if (method === deflated) return inflateRawSync(data);
  throw new Error(`Unsupported zip compression method ${method}`);
}
