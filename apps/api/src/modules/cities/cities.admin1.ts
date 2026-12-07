const expectedAdmin1Columns = 4;
const admin1CodePattern = /^[A-Z]{2}\.[^.]+$/;

export interface Admin1Region {
  key: string;
  name: string;
}

export function admin1Key(country: string, admin1: string): string {
  return `${country}.${admin1}`;
}

export function parseAdmin1Line(line: string): Admin1Region | null {
  const fields = line.split('\t');
  if (fields.length !== expectedAdmin1Columns) return null;
  const key = fields[0]!;
  const name = fields[1]!;
  if (!name || !admin1CodePattern.test(key)) return null;
  return { key, name };
}
