import { type CountryCode, countryName, sortedCountries } from '@zenith/core';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type Props = { value: CountryCode; onChange: (code: CountryCode) => void };

export function CountrySelect({ value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const options = useMemo(
    () =>
      sortedCountries(i18n.language).map((country) => ({
        code: country.code,
        name: countryName(country.code, i18n.language),
      })),
    [i18n.language],
  );

  return (
    <label className="field">
      <span className="field__label">{t('locations.citySearch.country')}</span>
      <select className="field__input" value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.code} value={option.code}>
            {option.name}
          </option>
        ))}
      </select>
    </label>
  );
}
