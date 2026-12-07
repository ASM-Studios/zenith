import type { SkyMap as SkyMapData, SkyPoint } from '@zenith/core';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '../ephemeris/ephemeris-format.ts';
import { constellationLabelPoint } from './constellation-label.ts';
import { constellationName } from './constellation-name.ts';
import { CARDINAL_LABEL_SCALE, SKY_MAP_VIEW, starRadius, toSvgPoint } from './sky-map-scale.ts';

type Props = {
  map: SkyMapData;
  instant: Date;
  timeZone: string;
  highlighted: string | null;
};

const coordinates = (point: SkyPoint, scale = 1): { x: string; y: string } => {
  const { x, y } = toSvgPoint(point, scale);
  return { x: x.toFixed(1), y: y.toFixed(1) };
};

export function SkyMap({ map, instant, timeZone, highlighted }: Props) {
  const { t, i18n } = useTranslation();
  const titleId = useId();
  const descId = useId();
  const moon = map.moon ? coordinates(map.moon) : null;
  const highlightedName = highlighted === null ? null : constellationName(t, highlighted);
  const labelPoint = highlighted === null ? null : constellationLabelPoint(map, highlighted);
  const label = labelPoint === null ? null : coordinates(labelPoint);
  return (
    <div className="sky-map">
      <svg
        viewBox={`0 0 ${SKY_MAP_VIEW.size} ${SKY_MAP_VIEW.size}`}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
      >
        <title id={titleId}>{t('sky.map.title')}</title>
        <desc id={descId}>
          {t('sky.map.description', {
            time: formatDateTime(instant, i18n.language, timeZone),
            count: map.stars.length,
          })}
          {highlightedName === null ? null : ` ${t('sky.constellations.highlighted', { name: highlightedName })}`}
        </desc>
        <circle className="sky-map__sky" cx={SKY_MAP_VIEW.center} cy={SKY_MAP_VIEW.center} r={SKY_MAP_VIEW.radius} />
        <g className="sky-map__lines">
          {map.lines.map((line) => {
            const from = coordinates(line.from);
            const to = coordinates(line.to);
            return (
              <line
                key={`${line.constellation} ${line.from.x} ${line.from.y} ${line.to.x} ${line.to.y}`}
                className={
                  line.constellation === highlighted ? 'sky-map__line sky-map__line--highlighted' : 'sky-map__line'
                }
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
              />
            );
          })}
        </g>
        <g className="sky-map__stars">
          {map.stars.map((star) => {
            const { x, y } = coordinates(star);
            return (
              <circle key={star.hr} className="sky-map__star" cx={x} cy={y} r={starRadius(star.magnitude).toFixed(1)} />
            );
          })}
        </g>
        {label ? (
          <text className="sky-map__label" x={label.x} y={label.y}>
            {highlightedName}
          </text>
        ) : null}
        {moon ? <circle className="sky-map__moon" cx={moon.x} cy={moon.y} r={6} /> : null}
        {map.cardinals.map((cardinal) => {
          const { x, y } = coordinates(cardinal, CARDINAL_LABEL_SCALE);
          return (
            <text key={cardinal.label} className="sky-map__cardinal" x={x} y={y}>
              {t(`weather.compass.${cardinal.label}`)}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
