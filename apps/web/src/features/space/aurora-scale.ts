import { MathUtils } from 'three';

export type Rgba = readonly [red: number, green: number, blue: number, alpha: number];

export const NO_ACTIVITY_PERCENT = 2;
export const VISIBLE_PERCENT = 18;

const LEGEND_PERCENTS = [2, 18, 50, 90] as const;

export interface AuroraLegendStop {
  percent: (typeof LEGEND_PERCENTS)[number];
  color: string;
}

interface ColorStop {
  percent: number;
  rgba: Rgba;
}

interface Segment {
  from: ColorStop;
  to: ColorStop;
}

const TRANSPARENT: Rgba = [0, 0, 0, 0];
const FAINT_GREEN: ColorStop = { percent: NO_ACTIVITY_PERCENT, rgba: [46, 204, 113, 40] };
const STRONG_FAINT_GREEN: ColorStop = { percent: VISIBLE_PERCENT, rgba: [46, 204, 113, 110] };
const VISIBLE_GREEN: ColorStop = { percent: VISIBLE_PERCENT, rgba: [46, 204, 113, 180] };
const YELLOW: ColorStop = { percent: 50, rgba: [241, 196, 15, 215] };
const RED: ColorStop = { percent: 90, rgba: [231, 76, 60, 240] };

const SEGMENTS: readonly Segment[] = [
  { from: FAINT_GREEN, to: STRONG_FAINT_GREEN },
  { from: VISIBLE_GREEN, to: YELLOW },
  { from: YELLOW, to: RED },
];

function blendChannel(from: number, to: number, weight: number): number {
  return Math.round(MathUtils.lerp(from, to, weight));
}

function blend({ from, to }: Segment, percent: number): Rgba {
  const weight = (percent - from.percent) / (to.percent - from.percent);
  return [
    blendChannel(from.rgba[0], to.rgba[0], weight),
    blendChannel(from.rgba[1], to.rgba[1], weight),
    blendChannel(from.rgba[2], to.rgba[2], weight),
    blendChannel(from.rgba[3], to.rgba[3], weight),
  ];
}

export function auroraColor(probabilityPercent: number): Rgba {
  const percent = MathUtils.clamp(probabilityPercent, 0, 100);
  if (percent < NO_ACTIVITY_PERCENT) return TRANSPARENT;
  const segment = SEGMENTS.find(({ to }) => percent < to.percent);
  return segment === undefined ? RED.rgba : blend(segment, percent);
}

function toCss([red, green, blue, alpha]: Rgba): string {
  return `rgb(${red} ${green} ${blue} / ${Math.round((alpha / 255) * 100) / 100})`;
}

export const auroraLegendStops: readonly AuroraLegendStop[] = LEGEND_PERCENTS.map((percent) => ({
  percent,
  color: toCss(auroraColor(percent)),
}));
