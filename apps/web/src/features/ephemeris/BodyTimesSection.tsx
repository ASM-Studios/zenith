import { useTranslation } from 'react-i18next';
import { formatClockList } from './ephemeris-format.ts';
import { EphemerisFact, EphemerisFacts, EphemerisSection } from './EphemerisSection.tsx';
import type { BodyDay } from './sky-day.ts';

type Props = { body: 'sun' | 'moon'; day: BodyDay; timeZone: string };

export function BodyTimesSection({ body, day, timeZone }: Props) {
  const { t, i18n } = useTranslation();
  const none = t('ephemeris.none');
  return (
    <EphemerisSection title={t(`ephemeris.${body}.title`)}>
      {day.presence === 'crossing' ? (
        <EphemerisFacts>
          <EphemerisFact
            label={t(`ephemeris.${body}.rise`)}
            value={formatClockList(day.rises, i18n.language, timeZone) ?? none}
          />
          <EphemerisFact
            label={t(`ephemeris.${body}.set`)}
            value={formatClockList(day.sets, i18n.language, timeZone) ?? none}
          />
        </EphemerisFacts>
      ) : (
        <p>{t(`ephemeris.${body}.${day.presence}`)}</p>
      )}
    </EphemerisSection>
  );
}
