import { describe, expect, it } from 'vitest';
import { readFirstZipEntry } from '../src/lib/zip.ts';
import { buildZip } from './helpers/zip.ts';

describe('readFirstZipEntry', () => {
  it('inflates a deflated entry', () => {
    expect(readFirstZipEntry(buildZip('a.txt', 'hello\nworld\n')).toString()).toBe('hello\nworld\n');
  });

  it('returns a stored entry as is', () => {
    expect(readFirstZipEntry(buildZip('a.txt', 'plain', 0)).toString()).toBe('plain');
  });

  it('rejects data that is not a zip archive', () => {
    expect(() => readFirstZipEntry(Buffer.from('nope'))).toThrow('Not a zip archive');
  });

  it('rejects an unsupported compression method', () => {
    const archive = buildZip('a.txt', 'x', 0);
    const central = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
    archive.writeUInt16LE(12, central + 10);

    expect(() => readFirstZipEntry(archive)).toThrow('Unsupported zip compression method 12');
  });

  it('rejects a corrupt directory', () => {
    const archive = buildZip('a.txt', 'x');
    const central = archive.lastIndexOf(Buffer.from([0x50, 0x4b, 0x01, 0x02]));
    archive.writeUInt32LE(0, central);

    expect(() => readFirstZipEntry(archive)).toThrow('Corrupt zip directory');
  });

  it('rejects a corrupt entry header', () => {
    const archive = buildZip('a.txt', 'x');
    archive.writeUInt32LE(0, 0);

    expect(() => readFirstZipEntry(archive)).toThrow('Corrupt zip entry');
  });
});
