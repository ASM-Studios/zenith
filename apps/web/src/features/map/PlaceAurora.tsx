import type { GeoPoint } from '@zenith/core';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { fetchSpaceReading, InstantDateSchema } from '../space/space-reading.ts';
import { useSpaceReading } from '../space/useSpaceReading.ts';
import { formatDecimal, formatTime } from '../weather/weather-format.ts';
import { WeatherSection } from '../weather/WeatherSection.tsx';

const AuroraAtPlaceSchema = z.object({
  forecastTime: InstantDateSchema,
  probabilityPercent: z.number().min(0).max(100),
});

export function PlaceAurora({ latitude, longitude }: GeoPoint) {
  const { t, i18n } = useTranslation();
  const load = useCallback(
    () =>
      fetchSpaceReading(
        `/api/space-weather/aurora/probability?latitude=${latitude}&longitude=${longitude}`,
        AuroraAtPlaceSchema,
      ),
    [latitude, longitude],
  );
  const state = useSpaceReading(load);
  return (
    <WeatherSection title={t('map.placeAurora.title')} state={state}>
      {({ probabilityPercent, forecastTime }) => (
        <p>
          {t('map.placeAurora.chance', {
            value: formatDecimal(probabilityPercent, i18n.language),
            time: formatTime(forecastTime, i18n.language),
          })}
        </p>
      )}
    </WeatherSection>
  );
}
