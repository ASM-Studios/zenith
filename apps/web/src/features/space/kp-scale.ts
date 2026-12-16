export type KpLevel = 'quiet' | 'unsettled' | 'active' | 'g1' | 'g2' | 'g3' | 'g4' | 'g5';

const LEVEL_FLOORS: readonly (readonly [number, KpLevel])[] = [
  [9, 'g5'],
  [8, 'g4'],
  [7, 'g3'],
  [6, 'g2'],
  [5, 'g1'],
  [4, 'active'],
  [3, 'unsettled'],
];

export function kpLevel(kp: number): KpLevel {
  return LEVEL_FLOORS.find(([floor]) => kp >= floor)?.[1] ?? 'quiet';
}
