import type { MapCredit } from '@zenith/core';

export function creditLink({ label, url }: MapCredit): string {
  return `<a href="${url}" rel="noreferrer">${label}</a>`;
}
