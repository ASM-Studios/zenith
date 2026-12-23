import type { HourlyForecast } from '@zenith/core';
import { useTranslation } from 'react-i18next';
import { ConditionIcon } from './ConditionIcon.tsx';
import { cssVariables } from './css-variables.ts';
import { dayMarkers } from './hourly-days.ts';
import { HOURLY_CARD_GAP, HOURLY_CARD_WIDTH } from './hourly-layout.ts';
import { CURVE_HEIGHT, curveHeights } from './temperature-curve.ts';
import { TemperatureCurve } from './TemperatureCurve.tsx';
import { TemperatureValue } from './TemperatureValue.tsx';
import { formatHourMinute } from './weather-format.ts';

const cardSizes = cssVariables({
  '--hourly-card-width': `${HOURLY_CARD_WIDTH}px`,
  '--hourly-card-gap': `${HOURLY_CARD_GAP}px`,
  '--hourly-curve-height': `${CURVE_HEIGHT}px`,
});

export function HourlyForecastList({ hours, timeZone }: { hours: readonly HourlyForecast[]; timeZone: string }) {
  const { i18n } = useTranslation();
  const language = i18n.language;
  const markers = dayMarkers(
    hours.map((hour) => hour.time),
    language,
    timeZone,
  );
  const heights = curveHeights(hours.map((hour) => hour.temperatureCelsius));

  return (
    <div className="weather-hourly" style={cardSizes}>
      <div className="weather-hourly__track">
        <ol className="weather-hourly__list">
          {hours.map((hour, index) => (
            <li
              className="weather-hourly__hour"
              key={hour.time}
              style={cssVariables({ '--hourly-point-y': `${heights[index]}px` })}
            >
              <span className="weather-hourly__day">{markers[index]}</span>
              <time dateTime={hour.time}>{formatHourMinute(hour.time, language, timeZone)}</time>
              <ConditionIcon condition={hour.condition} size={24} />
              <span className="weather-hourly__reading">
                <TemperatureValue celsius={hour.temperatureCelsius} language={language} />
              </span>
            </li>
          ))}
        </ol>
        <TemperatureCurve temperatures={hours.map((hour) => hour.temperatureCelsius)} />
      </div>
    </div>
  );
}
