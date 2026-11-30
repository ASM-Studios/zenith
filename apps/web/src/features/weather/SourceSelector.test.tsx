import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { SourceSelector, type SourceChoice } from './SourceSelector.tsx';

afterEach(cleanup);

const choices: readonly SourceChoice[] = [
  { id: 'open-meteo', name: 'Open-Meteo' },
  { id: 'met-norway', name: 'MET Norway' },
];

function renderSelector(value: string | null, onChange = vi.fn<(id: string | null) => void>()) {
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <SourceSelector label="Source for Now" choices={choices} value={value} onChange={onChange} />
    </I18nextProvider>,
  );
  return screen.getByRole('combobox', { name: 'Source for Now' });
}

function selectValue(element: HTMLElement) {
  if (!(element instanceof HTMLSelectElement)) {
    throw new Error('the source control is not a select element');
  }
  return element.value;
}

describe('source selector', () => {
  test('offers automatic choice then every source', () => {
    const select = renderSelector(null);

    const texts = Array.from(select.querySelectorAll('option'), (option) => option.textContent);
    expect(texts).toEqual(['Automatic', 'Open-Meteo', 'MET Norway']);
  });

  test('shows the chosen source as selected', () => {
    const select = renderSelector('met-norway');

    expect(selectValue(select)).toBe('met-norway');
  });

  test('reports the chosen source and automatic as no choice', () => {
    const onChange = vi.fn<(id: string | null) => void>();
    const select = renderSelector(null, onChange);

    fireEvent.change(select, { target: { value: 'met-norway' } });
    fireEvent.change(select, { target: { value: '' } });

    expect(onChange.mock.calls).toEqual([['met-norway'], [null]]);
  });
});
