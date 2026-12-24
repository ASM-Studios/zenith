import { useTranslation } from 'react-i18next';
import type { AnsweredSource } from './compared-source.ts';
import { comparisonHours } from './comparison-samples.ts';
import { COMPARISON_CHART, comparisonScale } from './comparison-scale.ts';
import { timeTicks } from './comparison-ticks.ts';
import { ComparisonAxes } from './ComparisonAxes.tsx';
import { ComparisonSeries } from './ComparisonSeries.tsx';

type Props = { sources: readonly AnsweredSource[]; label: string; timeZone: string; now: Date };

export function ComparisonChart({ sources, label, timeZone, now }: Props) {
  const { t, i18n } = useTranslation();
  const hours = comparisonHours(now);
  const scale = comparisonScale(
    sources.flatMap(({ samples }) => samples),
    hours,
  );
  return (
    <div className="comparison__scroll" role="group" aria-label={t('weather.comparison.scroll')} tabIndex={0}>
      <svg
        className="comparison__chart"
        viewBox={`0 0 ${COMPARISON_CHART.width} ${COMPARISON_CHART.height}`}
        role="img"
        aria-label={label}
      >
        <ComparisonAxes scale={scale} ticks={timeTicks(hours, i18n.language, timeZone)} />
        {sources.map((source) => (
          <ComparisonSeries key={source.id} source={source} scale={scale} />
        ))}
      </svg>
    </div>
  );
}
