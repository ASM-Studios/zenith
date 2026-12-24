import type { ConstellationVisibility } from './visibility.ts';

export type ConstellationSelection = { highlighted: string | null; instant?: Date };

export function selectConstellation(input: {
  constellation: string;
  highlighted: string | null;
  onMap: ReadonlySet<string>;
  visibilities: readonly ConstellationVisibility[];
}): ConstellationSelection {
  const { constellation, highlighted, onMap, visibilities } = input;
  const toggled = { highlighted: highlighted === constellation ? null : constellation };
  const visibility = visibilities.find((entry) => entry.constellation === constellation);
  if (onMap.has(constellation) || visibility === undefined) return toggled;
  return { highlighted: constellation, instant: visibility.bestTime };
}
