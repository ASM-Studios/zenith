import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';

export const fileLines = (file: string) =>
  createInterface({ input: createReadStream(file, 'utf8'), crlfDelay: Infinity });
