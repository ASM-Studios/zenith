import { useTranslation } from 'react-i18next';

export type SourceChoice = { id: string; name: string };

type Props = {
  label: string;
  choices: readonly SourceChoice[];
  value: string | null;
  onChange: (id: string | null) => void;
};

export function SourceSelector({ label, choices, value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <select
      className="weather-source-select"
      aria-label={label}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value === '' ? null : event.target.value)}
    >
      <option value="">{t('weather.sourceChoice.automatic')}</option>
      {choices.map((choice) => (
        <option key={choice.id} value={choice.id}>
          {choice.name}
        </option>
      ))}
    </select>
  );
}
