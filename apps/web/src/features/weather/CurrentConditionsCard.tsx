import type { CurrentConditions } from '@zenith/core';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import {
  compassPoint,
  formatDistance,
  formatMillimeters,
  formatNumber,
  formatPercent,
  formatSpeed,
  formatTemperature,
} from './weather-format.ts';

type FactKey =
  'feelsLike' | 'humidity' | 'wind' | 'gusts' | 'pressure' | 'precipitation' | 'cloudCover' | 'visibility' | 'uvIndex';

function optional(value: number | null, format: (value: number) => string): string | null {
  return value === null ? null : format(value);
}

function windValue(conditions: CurrentConditions, language: string, t: TFunction): string | null {
  const { windSpeedKmh, windDirectionDegrees } = conditions;
  return optional(windSpeedKmh, (kmh) => {
    const speed = formatSpeed(kmh, language);
    return windDirectionDegrees === null
      ? speed
      : t('weather.windValue', { speed, direction: t(`weather.compass.${compassPoint(windDirectionDegrees)}`) });
  });
}

export function CurrentConditionsCard({ conditions }: { conditions: CurrentConditions }) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const facts: [FactKey, string | null][] = [
    ['feelsLike', optional(conditions.apparentTemperatureCelsius, (v) => formatTemperature(v, language))],
    ['humidity', optional(conditions.relativeHumidityPercent, (v) => formatPercent(v, language))],
    ['wind', windValue(conditions, language, t)],
    ['gusts', optional(conditions.windGustKmh, (v) => formatSpeed(v, language))],
    [
      'pressure',
      optional(conditions.pressureHpa, (v) => t('weather.pressureValue', { value: formatNumber(v, language) })),
    ],
    ['precipitation', optional(conditions.precipitationMm, (v) => formatMillimeters(v, language))],
    ['cloudCover', optional(conditions.cloudCoverPercent, (v) => formatPercent(v, language))],
    ['visibility', optional(conditions.visibilityMeters, (v) => formatDistance(v, language))],
    ['uvIndex', optional(conditions.uvIndex, (v) => formatNumber(v, language))],
  ];

  return (
    <div className="weather-current">
      <div>
        <p className="weather-current__temperature">{formatTemperature(conditions.temperatureCelsius, language)}</p>
        <p className="weather-current__condition">{t(`weather.conditions.${conditions.condition}`)}</p>
      </div>
      <dl className="weather-facts">
        {facts.map(([key, value]) =>
          value === null ? null : (
            <div className="weather-facts__row" key={key}>
              <dt>{t(`weather.current.${key}`)}</dt>
              <dd>{value}</dd>
            </div>
          ),
        )}
      </dl>
    </div>
  );
}
