const letterFolds: Record<string, string> = {
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  ø: 'o',
  ł: 'l',
  đ: 'd',
  ð: 'd',
  þ: 'th',
  ħ: 'h',
  ı: 'i',
};

const foldableLetter = new RegExp(`[${Object.keys(letterFolds).join('')}]`, 'g');

export function foldName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(foldableLetter, (letter) => letterFolds[letter]!)
    .replace(/\s+/g, ' ')
    .trim();
}
