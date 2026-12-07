export type TrigramSet = ReadonlySet<string>;

const word = /[\p{L}\p{N}]+/gu;

export function trigrams(text: string): TrigramSet {
  const result = new Set<string>();
  for (const [match] of text.toLowerCase().matchAll(word)) {
    const padded = `  ${match} `;
    for (let start = 0; start + 3 <= padded.length; start += 1) result.add(padded.slice(start, start + 3));
  }
  return result;
}

export function trigramSimilarity(left: TrigramSet, right: TrigramSet): number {
  let shared = 0;
  for (const trigram of left) if (right.has(trigram)) shared += 1;
  const union = left.size + right.size - shared;
  return union === 0 ? 0 : shared / union;
}
