import { darkColors, lightColors } from './tokens.ts';

export type Palette = {
  background: string;
  surface: string;
  text: string;
  mutedText: string;
  border: string;
  accent: string;
};

function paletteOf(colors: typeof darkColors | typeof lightColors): Palette {
  return {
    background: colors.page,
    surface: colors.card,
    text: colors.textPrimary,
    mutedText: colors.textSecondary,
    border: colors.border,
    accent: colors.source1,
  };
}

export const darkPalette: Palette = paletteOf(darkColors);

export const lightPalette: Palette = paletteOf(lightColors);
