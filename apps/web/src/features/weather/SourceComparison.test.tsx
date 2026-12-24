import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import type { HourlyForecast } from '@zenith/core';
import { stubAttribution, stubHourlyForecast } from '@zenith/core/testing';
import type { WeatherClient, WeatherReading } from '@zenith/weather';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { json, stubApi } from '../../test/stub-api.ts';
import { sourcePreferencesStorageKey } from './source-preferences-storage.ts';
import { SourceComparison } from './SourceComparison.tsx';
import { WeatherClientContext } from './weather-client-context.ts';

const now = new Date('2026-01-15T00:10:00Z');
const tokyo = { latitude: 35.68, longitude: 139.69 };
const names: Record<string, string> = { 'open-meteo': 'Open-Meteo', 'met-norway': 'MET Norway', third: 'Third' };
const sourcesPath = '/api/weather/sources?dataType=hourly&latitude=35.68&longitude=139.69';

type Answer = () => Promise<WeatherReading>;

const attributionOf = (id: string) => ({ ...stubAttribution, name: names[id] ?? id });

function answer(id: string, hours: HourlyForecast[] = stubHourlyForecast, status: 'fresh' | 'stale' = 'fresh'): Answer {
  return async () => ({ data: hours, provider: { id, attribution: attributionOf(id) }, updatedAt: now, status });
}

const fails: Answer = () => Promise.reject(new Error('down'));
const hangs: Answer = () => new Promise(() => undefined);

function listSources(...ids: string[]) {
  stubApi({ [sourcesPath]: json(200, { sources: ids.map((id) => ({ id, attribution: attributionOf(id) })) }) });
}

function renderComparison(answers: Record<string, Answer>) {
  const get = vi.fn<WeatherClient['get']>((_dataType, _location, ids = []) => (answers[ids[0] ?? ''] ?? fails)());
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <WeatherClientContext value={{ get }}>
        <SourceComparison location={tokyo} now={now} />
      </WeatherClientContext>
    </I18nextProvider>,
  );
  return get;
}

const open = () => fireEvent.click(screen.getByRole('button', { name: 'Show the comparison' }));
const legendOf = (name: string) =>
  screen.getAllByRole('listitem').find((item) => item.textContent?.startsWith(name))?.textContent;

beforeEach(() => listSources('open-meteo', 'met-norway'));

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('source comparison', () => {
  test('asks no source before it is opened, then each source once', async () => {
    const get = renderComparison({ 'open-meteo': answer('open-meteo'), 'met-norway': answer('met-norway') });
    expect(get).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();

    open();
    await screen.findByTestId('series-met-norway');
    fireEvent.click(screen.getByRole('button', { name: 'Hide the comparison' }));
    expect(screen.queryByRole('img')).toBeNull();
    open();

    expect(screen.getByRole('img')).toBeTruthy();
    expect(get.mock.calls.map(([dataType, , ids]) => [dataType, ids])).toEqual([
      ['hourly', ['open-meteo']],
      ['hourly', ['met-norway']],
    ]);
  });

  test('draws, names and credits every source without touching the source preference', async () => {
    localStorage.setItem(sourcePreferencesStorageKey, '{"hourly":"met-norway"}');
    renderComparison({ 'open-meteo': answer('open-meteo'), 'met-norway': answer('met-norway') });
    open();

    await screen.findByTestId('series-open-meteo');
    await screen.findByTestId('series-met-norway');
    expect(screen.getByRole('img', { name: /from Open-Meteo and MET Norway$/ })).toBeTruthy();
    expect(legendOf('MET Norway')).toContain('Updated');
    expect(screen.getByRole('link', { name: 'Open-Meteo' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'MET Norway' })).toBeTruthy();
    expect(localStorage.getItem(sourcePreferencesStorageKey)).toBe('{"hourly":"met-norway"}');
  });

  test('gives the values in a table, in the time zone of the place, with gaps named', async () => {
    renderComparison({
      'open-meteo': answer('open-meteo'),
      'met-norway': answer(
        'met-norway',
        stubHourlyForecast.filter((_, index) => index !== 1),
      ),
    });
    open();
    await screen.findByTestId('series-met-norway');

    const table = screen.getByRole('table', { hidden: true });
    const cells = within(table)
      .getAllByRole('row', { hidden: true })
      .slice(0, 3)
      .map((row) => Array.from(row.children, (cell) => cell.textContent));
    expect(cells).toEqual([
      ['Hour', 'Open-Meteo', 'MET Norway'],
      ['Thu 09:00', '-2°C', '-2°C'],
      ['Thu 10:00', '-1.8°C', 'No data'],
    ]);
    expect(within(table).getAllByRole('row', { hidden: true })).toHaveLength(49);
  });

  test('breaks the line at a missing hour and still marks the lone hour before it', async () => {
    renderComparison({
      'open-meteo': answer('open-meteo'),
      'met-norway': answer(
        'met-norway',
        stubHourlyForecast.filter((_, index) => index !== 1),
      ),
    });
    open();

    const series = await screen.findByTestId('series-met-norway');
    const [line, firstMarker] = series.querySelectorAll('path');
    const starts = line?.getAttribute('d')?.match(/M[\d.]+ [\d.]+/g) ?? [];
    expect(starts).toHaveLength(2);
    expect(firstMarker?.getAttribute('transform')).toBe(`translate(${starts[0]?.slice(1)})`);
  });

  test('keeps the other sources when one fails or answers for another source', async () => {
    listSources('open-meteo', 'met-norway', 'third', 'fourth');
    const get = renderComparison({
      'open-meteo': answer('open-meteo'),
      'met-norway': fails,
      third: answer('third', stubHourlyForecast, 'stale'),
      fourth: answer('open-meteo'),
    });
    open();

    await screen.findByTestId('series-third');
    expect(get).toHaveBeenCalledTimes(4);
    expect(screen.getByTestId('series-open-meteo')).toBeTruthy();
    expect(legendOf('MET Norway')).toContain('Unavailable right now');
    expect(legendOf('fourth')).toContain('Unavailable right now');
    expect(legendOf('Third')).toContain('the source is not answering');
    expect(screen.queryByTestId('series-fourth')).toBeNull();
  });

  test('draws the sources that answered while a slow one is pending', async () => {
    renderComparison({ 'open-meteo': answer('open-meteo'), 'met-norway': hangs });
    open();

    await screen.findByTestId('series-open-meteo');
    expect(legendOf('MET Norway')).toContain('Loading...');
  });

  test('says when only one source covers the place, without asking for any forecast', async () => {
    listSources('third');
    const get = renderComparison({});
    open();

    expect(await screen.findByText(/^Only Third covers this place/)).toBeTruthy();
    expect(get).not.toHaveBeenCalled();
  });

  test('says when only one source has hours to compare', async () => {
    renderComparison({ 'open-meteo': answer('open-meteo'), 'met-norway': answer('met-norway', []) });
    open();

    expect(await screen.findByText(/^Only Open-Meteo is available right now/)).toBeTruthy();
    expect(screen.queryByRole('img')).toBeNull();
  });

  test('compares the browser sources when the server does not list them', async () => {
    stubApi({});
    renderComparison({ 'open-meteo': answer('open-meteo'), 'met-norway': answer('met-norway') });
    open();

    expect(await screen.findByTestId('series-met-norway')).toBeTruthy();
    expect(screen.getByTestId('series-open-meteo')).toBeTruthy();
  });

  test('says the data is unavailable when every source fails', async () => {
    renderComparison({});
    open();

    expect(await screen.findByText(/no saved copy exists/)).toBeTruthy();
  });
});
