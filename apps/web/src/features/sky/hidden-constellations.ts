export const noneHidden: ReadonlySet<string> = new Set<string>();

export function toggleHidden(hidden: ReadonlySet<string>, constellation: string): ReadonlySet<string> {
  const next = new Set(hidden);
  if (next.has(constellation)) {
    next.delete(constellation);
  } else {
    next.add(constellation);
  }
  return next;
}

export function hideAll(constellations: Iterable<string>): ReadonlySet<string> {
  return new Set(constellations);
}
