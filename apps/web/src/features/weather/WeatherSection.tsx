import { useId, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { ReadingState } from './reading-state.ts';
import { ReadingStatus } from './ReadingStatus.tsx';
import { SourceAttribution } from './SourceAttribution.tsx';

type Props<T> = { title: string; state: ReadingState<T>; children: (data: T) => ReactNode };

export function WeatherSection<T>({ title, state, children }: Props<T>) {
  const { t } = useTranslation();
  const id = useId();
  return (
    <section className="weather-section" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      {state.kind === 'loading' && <p className="weather-loading">{t('weather.loading')}</p>}
      {state.kind === 'unavailable' && (
        <p className="weather-unavailable" role="alert">
          {t('weather.unavailable')}
        </p>
      )}
      {state.kind === 'ready' && (
        <>
          <ReadingStatus reading={state.reading} />
          {children(state.data)}
          <SourceAttribution attribution={state.reading.provider.attribution} />
        </>
      )}
    </section>
  );
}
