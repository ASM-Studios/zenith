import type { TFunction } from 'i18next';
import names from '../../i18n/locales/constellations.en.json';

type ConstellationCode = keyof typeof names.constellations;

const isConstellationCode = (code: string): code is ConstellationCode => Object.hasOwn(names.constellations, code);

export function constellationName(t: TFunction, code: string): string {
  return isConstellationCode(code) ? t(`constellations.${code}`) : code;
}
