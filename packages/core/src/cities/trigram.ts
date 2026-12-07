type TrigramSet = ReadonlySet<string>;

const word = /[\p{L}\p{N}]+/gu;

export function trigrams(text: string): TrigramSet {
  const result = new Set<string>();
  for (const [match] of text.toLowerCase().matchAll(word)) {
    const padded = `  ${match} `;
    for (let start = 0; start + 3 <= padded.length; start += 1) result.add(padded.slice(start, start + 3));
  }
  return result;
}
