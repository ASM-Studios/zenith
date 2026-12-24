import { useTranslation } from 'react-i18next';
import type { AnsweredSource } from './compared-source.ts';
import { comparisonRows } from './comparison-samples.ts';
import { formatHourMinute, formatTemperature, formatWeekday } from './weather-format.ts';

type Props = { sources: readonly AnsweredSource[]; caption: string; timeZone: string };

export function ComparisonTable({ sources, caption, timeZone }: Props) {
  const { t, i18n } = useTranslation();
  const language = i18n.language;
  const rows = comparisonRows(sources.map(({ samples }) => samples));
  return (
    <details className="comparison__details">
      <summary>{t('space.indicator.tableSummary')}</summary>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">{t('space.indicator.hour')}</th>
            {sources.map(({ id, name }) => (
              <th key={id} scope="col">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ time, temperatures }) => {
            const instant = new Date(time).toISOString();
            return (
              <tr key={time}>
                <th scope="row">
                  <time dateTime={instant}>
                    {formatWeekday(instant, language, timeZone)} {formatHourMinute(instant, language, timeZone)}
                  </time>
                </th>
                {sources.map(({ id }, index) => {
                  const celsius = temperatures[index] ?? null;
                  return (
                    <td key={id}>{celsius === null ? t('space.noValue') : formatTemperature(celsius, language, 1)}</td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </details>
  );
}
