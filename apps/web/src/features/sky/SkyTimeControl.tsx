import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { fromLocalInputValue, toLocalInputValue } from './sky-instant.ts';

const HOUR_MS = 3_600_000;

type Props = {
  instant: Date;
  timeZone: string;
  onChange: (instant: Date) => void;
  onNow: () => void;
};

export function SkyTimeControl({ instant, timeZone, onChange, onNow }: Props) {
  const { t } = useTranslation();
  const inputId = useId();
  const shiftBy = (deltaMs: number) => onChange(new Date(instant.getTime() + deltaMs));
  return (
    <fieldset className="weather-section sky-time">
      <legend>{t('sky.time.legend')}</legend>
      <div className="ephemeris-controls">
        <label htmlFor={inputId}>{t('sky.time.input', { zone: timeZone })}</label>
        <input
          id={inputId}
          type="datetime-local"
          step={60}
          value={toLocalInputValue(instant, timeZone)}
          onChange={(event) => {
            const parsed = fromLocalInputValue(event.target.value, timeZone);
            if (parsed !== null) onChange(parsed);
          }}
        />
        <button type="button" onClick={() => shiftBy(-HOUR_MS)}>
          {t('sky.time.back')}
        </button>
        <button type="button" onClick={() => shiftBy(HOUR_MS)}>
          {t('sky.time.forward')}
        </button>
        <button type="button" onClick={onNow}>
          {t('sky.time.now')}
        </button>
      </div>
    </fieldset>
  );
}
