import type { GeoPoint } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { answeredSources, comparedSources } from './compared-source.ts';
import { ComparisonChart } from './ComparisonChart.tsx';
import { ComparisonLegend } from './ComparisonLegend.tsx';
import { ComparisonTable } from './ComparisonTable.tsx';
import { parseHourly } from './parse-hourly.ts';
import { SourceAttribution } from './SourceAttribution.tsx';
import { useListedSources } from './useListedSources.ts';
import { useLocationTimeZone } from './useLocationTimeZone.ts';
import { useSourceReadings } from './useSourceReadings.ts';

export function ComparisonPanel({ location, now }: { location: GeoPoint; now: Date }) {
  const { t, i18n } = useTranslation();
  const timeZone = useLocationTimeZone(location);
  const choices = useListedSources('hourly', location);
  const comparable = choices && choices.length > 1 ? choices : [];
  const stateOf = useSourceReadings(
    'hourly',
    location,
    comparable.map(({ id }) => id),
    parseHourly,
  );
  if (!choices) {
    return <p className="weather-loading">{t('weather.loading')}</p>;
  }
  const [onlyChoice] = choices;
  if (onlyChoice && comparable.length === 0) {
    return <p className="comparison__note">{t('weather.comparison.singleSource', { name: onlyChoice.name })}</p>;
  }

  const sources = comparedSources(comparable, stateOf, now);
  const answered = answeredSources(sources);
  const [first, second] = answered;
  const waiting = sources.some(({ state }) => state.kind === 'loading');
  const names = new Intl.ListFormat(i18n.language).format(answered.map(({ name }) => name));
  const label = t('weather.comparison.chart', { sources: names });
  return (
    <>
      <ComparisonLegend sources={sources} timeZone={timeZone} />
      {!first && !waiting && <p className="weather-unavailable">{t('weather.unavailable')}</p>}
      {first && !second && !waiting && (
        <p className="comparison__note">{t('weather.comparison.singleAnswer', { name: first.name })}</p>
      )}
      {first && (second || waiting) && (
        <>
          <ComparisonChart sources={answered} label={label} timeZone={timeZone} now={now} />
          <ComparisonTable sources={answered} caption={label} timeZone={timeZone} />
          {sources.map(
            ({ id, state }) =>
              state.kind === 'ready' && <SourceAttribution key={id} attribution={state.reading.provider.attribution} />,
          )}
        </>
      )}
    </>
  );
}
