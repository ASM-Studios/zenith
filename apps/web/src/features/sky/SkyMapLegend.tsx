import type { SkyMap } from '@zenith/core';
import type { ReactElement } from 'react';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { formatIllumination } from '../ephemeris/ephemeris-format.ts';

type LegendSymbol = 'horizon' | 'lines' | 'stars' | 'moon' | 'cardinals';

const SYMBOL_SHAPES: Record<LegendSymbol, ReactElement> = {
  horizon: <circle className="sky-map__sky" cx={10} cy={10} r={8} />,
  lines: <line className="sky-map__line" x1={2} y1={10} x2={18} y2={10} />,
  stars: <circle className="sky-map__star" cx={10} cy={10} r={3} />,
  moon: <circle className="sky-map__moon" cx={10} cy={10} r={6} />,
  cardinals: (
    <text className="sky-map__cardinal" x={10} y={10}>
      N
    </text>
  ),
};

const SYMBOLS: readonly LegendSymbol[] = ['horizon', 'lines', 'stars', 'moon', 'cardinals'];

export function SkyMapLegend({ map, magnitudeLimit }: { map: SkyMap; magnitudeLimit: number }) {
  const { t, i18n } = useTranslation();
  const titleId = useId();

  return (
    <section className="weather-section sky-legend" aria-labelledby={titleId}>
      <h2 id={titleId}>{t('sky.legend.title')}</h2>
      <ul>
        {SYMBOLS.map((symbol) => (
          <li key={symbol}>
            <svg className="sky-legend__symbol" viewBox="0 0 20 20" aria-hidden="true">
              {SYMBOL_SHAPES[symbol]}
            </svg>
            {t(`sky.legend.${symbol}`)}
          </li>
        ))}
      </ul>
      <p>{t('sky.legend.count', { count: map.stars.length, limit: magnitudeLimit })}</p>
      <p>
        {map.moon === null
          ? t('sky.legend.moonDown')
          : t('sky.legend.moonUp', { illumination: formatIllumination(map.moon.fraction, i18n.language) })}
      </p>
    </section>
  );
}
