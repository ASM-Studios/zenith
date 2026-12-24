import { useTranslation } from 'react-i18next';
import { COMPARISON_CHART, type ComparisonScale } from './comparison-scale.ts';
import type { TimeTick } from './comparison-ticks.ts';
import { formatTemperature } from './weather-format.ts';

export function ComparisonAxes({ scale, ticks }: { scale: ComparisonScale; ticks: readonly TimeTick[] }) {
  const { i18n } = useTranslation();
  const { width, height, left, right, top, bottom } = COMPARISON_CHART;
  const floor = height - bottom;
  return (
    <g>
      {scale.degrees.map((celsius) => (
        <g key={celsius}>
          <line className="comparison__grid" x1={left} x2={width - right} y1={scale.y(celsius)} y2={scale.y(celsius)} />
          <text className="comparison__label" x={left - 6} y={scale.y(celsius) + 4} textAnchor="end">
            {formatTemperature(celsius, i18n.language)}
          </text>
        </g>
      ))}
      {ticks.map(({ time, hour, day }) => (
        <g key={time}>
          <line className="comparison__grid" x1={scale.x(time)} x2={scale.x(time)} y1={top} y2={floor} />
          <text className="comparison__label" x={scale.x(time)} y={floor + 16} textAnchor="middle">
            {hour}
          </text>
          <text className="comparison__label" x={scale.x(time)} y={floor + 32} textAnchor="middle">
            {day}
          </text>
        </g>
      ))}
    </g>
  );
}
