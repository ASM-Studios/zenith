import { CHART, type ChartScale, type CurvePoint } from '@zenith/core';

export const curvePath = (curve: readonly CurvePoint[], scale: ChartScale): string =>
  curve
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'}${scale.x(point.time).toFixed(1)} ${scale.y(point.altitude).toFixed(1)}`,
    )
    .join(' ');

export const plotBounds = { left: CHART.left, right: CHART.width - CHART.right, bottom: CHART.height - CHART.bottom };

export const isWithin = (instant: number, from: Date, to: Date): boolean =>
  instant >= from.getTime() && instant <= to.getTime();
