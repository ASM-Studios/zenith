export function metNorwayUserAgent(contact: string | undefined): string | undefined {
  return contact === undefined ? undefined : `zenith/1.0 ${contact}`;
}
