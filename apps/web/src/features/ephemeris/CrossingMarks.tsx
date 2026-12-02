import { useTranslation } from 'react-i18next';
import { CHART, type ChartScale } from './chart-scale.ts';
import { formatClock } from './ephemeris-format.ts';

type Props = { body: 'sun' | 'moon'; times: readonly Date[]; scale: ChartScale; timeZone: string };

const EDGE_PX = 34;
const LABEL_OFFSET_PX = 10;

const anchorAt = (x: number): 'start' | 'middle' | 'end' => {
  if (x < CHART.left + EDGE_PX) return 'start';
  if (x > CHART.width - CHART.right - EDGE_PX) return 'end';
  return 'middle';
};

export function CrossingMarks({ body, times, scale, timeZone }: Props) {
  const { i18n } = useTranslation();
  const horizon = scale.y(0);
  const labelY = body === 'sun' ? horizon - LABEL_OFFSET_PX : horizon + LABEL_OFFSET_PX + 6;
  return (
    <g className={`sky-chart__marks sky-chart__marks--${body}`}>
      {times.map((time) => {
        const x = scale.x(time.getTime());
        return (
          <g key={time.getTime()}>
            <circle className="sky-chart__dot" cx={x} cy={horizon} r={4} />
            <text
              className="sky-chart__time"
              data-testid={`${body}-crossing`}
              x={x}
              y={labelY}
              textAnchor={anchorAt(x)}
            >
              {formatClock(time, i18n.language, timeZone)}
            </text>
          </g>
        );
      })}
    </g>
  );
}
