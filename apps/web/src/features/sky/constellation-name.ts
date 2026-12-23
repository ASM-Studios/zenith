import { isConstellationCode } from '@zenith/core';
import type { TFunction } from 'i18next';

export function constellationName(t: TFunction, code: string): string {
  return isConstellationCode(code) ? t(`constellations.${code}`) : code;
}
