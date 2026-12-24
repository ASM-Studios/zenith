import { InstantSchema } from '../weather/scalars.ts';

const DEFAULT_TIME = /<Dimension\b[^>]*\bname="time"[^>]*\bdefault="([^"]+)"/;

export function parseLatestCloudTime(capabilitiesXml: string): string {
  return InstantSchema.parse(DEFAULT_TIME.exec(capabilitiesXml)?.[1]);
}
