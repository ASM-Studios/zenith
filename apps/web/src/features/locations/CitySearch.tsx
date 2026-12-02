import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { City } from '../../api/cities.ts';
import { LocationField } from './LocationField.tsx';
import { useCitySearch } from './useCitySearch.ts';

type Props = { onPick: (city: City) => void };

export function CitySearch({ onPick }: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const { status, cities } = useCitySearch(query);

  function pick(city: City) {
    setQuery('');
    onPick(city);
  }

  return (
    <div className="city-search">
      <LocationField label={t('locations.citySearch.label')} value={query} onChange={setQuery} />
      {status === 'loading' && <p className="city-search__status">{t('locations.citySearch.loading')}</p>}
      {status === 'error' && (
        <p className="locations-error" role="alert">
          {t('locations.citySearch.error')}
        </p>
      )}
      {status === 'ready' &&
        (cities.length === 0 ? (
          <p className="city-search__status">{t('locations.citySearch.empty')}</p>
        ) : (
          <ul className="city-search__results" aria-label={t('locations.citySearch.results')}>
            {cities.map((city) => (
              <li key={city.id}>
                <button className="city-search__result" type="button" onClick={() => pick(city)}>
                  <span>{city.name}</span>
                  <span className="city-search__place">{[city.region, city.country].filter(Boolean).join(', ')}</span>
                </button>
              </li>
            ))}
          </ul>
        ))}
    </div>
  );
}
