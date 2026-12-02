import { useTranslation } from 'react-i18next';
import { CHART, type ChartScale } from './chart-scale.ts';
import { formatHourTick } from './ephemeris-format.ts';

type Props = { scale: ChartScale; timeZone: string; now: number | null };

export function ChartAxes({ scale, timeZone, now }: Props) {
  const { i18n } = useTranslation();
  const right = CHART.width - CHART.right;
  const bottom = CHART.height - CHART.bottom;
  return (
    <g className="sky-chart__axes">
      <rect
        className="sky-chart__below"
        x={CHART.left}
        y={scale.y(0)}
        width={right - CHART.left}
        height={bottom - scale.y(0)}
      />
      {scale.gridDegrees.map((degrees) => (
        <g key={degrees}>
          <line
            className={degrees === 0 ? 'sky-chart__horizon' : 'sky-chart__grid'}
            x1={CHART.left}
            x2={right}
            y1={scale.y(degrees)}
            y2={scale.y(degrees)}
          />
          <text className="sky-chart__label" x={CHART.left - 6} y={scale.y(degrees) + 4} textAnchor="end">
            {`${degrees}°`}
          </text>
        </g>
      ))}
      {scale.hourTicks.map((time) => (
        <text key={time} className="sky-chart__label" x={scale.x(time)} y={CHART.height - 8} textAnchor="middle">
          {formatHourTick(time, i18n.language, timeZone)}
        </text>
      ))}
      {now !== null && (
        <line
          className="sky-chart__now"
          data-testid="now-marker"
          x1={scale.x(now)}
          x2={scale.x(now)}
          y1={CHART.top}
          y2={bottom}
        />
      )}
    </g>
  );
}
