import type { Planet } from '@zenith/core';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import type { WindowMode } from './sky-window.ts';

type Props = {
  mode: WindowMode;
  onMode: (mode: WindowMode) => void;
  day: string;
  onDay: (day: string) => void;
  planet: Planet;
  onPlanet: (planet: Planet) => void;
};

const MODES: readonly WindowMode[] = ['fixed', 'rolling'];

const PLANETS: readonly Planet[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'];

export function EphemerisControls({ mode, onMode, day, onDay, planet, onPlanet }: Props) {
  const { t } = useTranslation();
  const name = useId();
  const dayId = useId();
  const planetId = useId();
  return (
    <div className="ephemeris-controls">
      <fieldset className="ephemeris-modes">
        <legend>{t('ephemeris.mode.label')}</legend>
        {MODES.map((value) => (
          <label key={value}>
            <input type="radio" name={name} checked={mode === value} onChange={() => onMode(value)} />
            {t(`ephemeris.mode.${value}`)}
          </label>
        ))}
      </fieldset>
      {mode === 'fixed' && (
        <label htmlFor={dayId}>
          {t('ephemeris.day')}
          <input
            id={dayId}
            type="date"
            value={day}
            onChange={(event) => event.target.value && onDay(event.target.value)}
          />
        </label>
      )}
      <label htmlFor={planetId}>
        {t('ephemeris.planet.label')}
        <select
          id={planetId}
          value={planet}
          onChange={(event) => onPlanet(PLANETS.find((value) => value === event.target.value) ?? planet)}
        >
          {PLANETS.map((value) => (
            <option key={value} value={value}>
              {t(`ephemeris.${value}.title`)}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
