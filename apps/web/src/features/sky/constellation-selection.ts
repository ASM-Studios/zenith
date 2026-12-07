import type { ConstellationVisibility } from '@zenith/core';

export type Selection = { highlighted: string | null; instant?: Date };

export function selectConstellation(input: {
  constellation: string;
  highlighted: string | null;
  onMap: ReadonlySet<string>;
  visibilities: readonly ConstellationVisibility[];
}): Selection {
  const { constellation, highlighted, onMap, visibilities } = input;
  const toggled = { highlighted: highlighted === constellation ? null : constellation };
  if (onMap.has(constellation)) {
    return toggled;
  }
  const visibility = visibilities.find((entry) => entry.constellation === constellation);
  if (visibility === undefined) {
    return toggled;
  }
  return { highlighted: constellation, instant: visibility.bestTime };
}
