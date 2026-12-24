import { useTranslation } from 'react-i18next';
import type { ComparedSource } from './compared-source.ts';
import { seriesColour, seriesMarker } from './series-style.ts';
import { formatTime } from './weather-format.ts';

function SourceStatus({ state, timeZone }: Pick<ComparedSource, 'state'> & { timeZone: string }) {
  const { t, i18n } = useTranslation();
  if (state.kind === 'loading') {
    return t('weather.loading');
  }
  if (state.kind === 'unavailable') {
    return t('weather.comparison.unavailable');
  }
  const time = formatTime(state.reading.updatedAt, i18n.language, timeZone);
  return state.reading.status === 'stale' ? t('weather.stale', { time }) : t('weather.updated', { time });
}

export function ComparisonLegend({ sources, timeZone }: { sources: readonly ComparedSource[]; timeZone: string }) {
  return (
    <ul className="comparison__legend" aria-live="polite">
      {sources.map(({ id, name, slot, state }) => (
        <li key={id} style={seriesColour(slot)}>
          {state.kind === 'ready' && (
            <svg width={32} height={14} viewBox="-16 -7 32 14" aria-hidden="true">
              <path className="comparison__line" d="M-16 0H16" />
              <path className="comparison__marker" d={seriesMarker(slot)} />
            </svg>
          )}
          <span className="comparison__source">{name}</span>
          <span className="comparison__status">
            <SourceStatus state={state} timeZone={timeZone} />
          </span>
        </li>
      ))}
    </ul>
  );
}
