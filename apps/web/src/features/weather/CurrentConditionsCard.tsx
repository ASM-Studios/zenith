import type { CurrentConditions } from '@zenith/core';
import type { TFunction } from 'i18next';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ConditionIcon } from './ConditionIcon.tsx';
import { TemperatureValue } from './TemperatureValue.tsx';
import {
  compassPoint,
  formatDistance,
  formatMillimeters,
  formatNumber,
  formatPercent,
  formatSpeed,
  optional,
} from './weather-format.ts';

type FactKey =
  'feelsLike' | 'humidity' | 'wind' | 'gusts' | 'pressure' | 'precipitation' | 'cloudCover' | 'visibility' | 'uvIndex';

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
  const facts: [FactKey, ReactNode][] = [
    [
      'feelsLike',
      optional(conditions.apparentTemperatureCelsius, (v) => <TemperatureValue celsius={v} language={language} />),
    ],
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
      <div className="weather-current__now">
        <ConditionIcon condition={conditions.condition} size={44} />
        <p className="weather-current__temperature">
          <TemperatureValue celsius={conditions.temperatureCelsius} language={language} />
        </p>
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
