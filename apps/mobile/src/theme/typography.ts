export type FontWeight = 300 | 400 | 500 | 600;

const families: Record<FontWeight, string> = {
  300: 'InterTight_300Light',
  400: 'InterTight_400Regular',
  500: 'InterTight_500Medium',
  600: 'InterTight_600SemiBold',
};

export function fontFamily(weight: FontWeight): string {
  return families[weight];
}

export function textStyle(fontSize: number, weight: FontWeight): { fontFamily: string; fontSize: number } {
  return { fontFamily: fontFamily(weight), fontSize };
}
