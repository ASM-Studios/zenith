import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { SkyTimeControl } from './SkyTimeControl.tsx';

afterEach(cleanup);

const noonInParis = new Date('2026-03-20T11:00:00Z');

function renderControl() {
  const onChange = vi.fn<(instant: Date) => void>();
  const onNow = vi.fn<() => void>();
  render(
    <I18nextProvider i18n={i18nFor('en')}>
      <SkyTimeControl instant={noonInParis} timeZone="Europe/Paris" onChange={onChange} onNow={onNow} />
    </I18nextProvider>,
  );
  return { onChange, onNow };
}

const dateInput = () => screen.getByLabelText<HTMLInputElement>('Date and time (Europe/Paris)');

describe('sky time control', () => {
  test('shows the instant as the wall clock of the place time zone', () => {
    renderControl();

    expect(screen.getByRole('group', { name: 'Time' })).toBeTruthy();
    expect(dateInput().value).toBe('2026-03-20T12:00');
  });

  test('moves the instant one hour back and forward', () => {
    const { onChange } = renderControl();

    fireEvent.click(screen.getByRole('button', { name: '1 hour earlier' }));
    fireEvent.click(screen.getByRole('button', { name: '1 hour later' }));

    expect(onChange.mock.calls.map(([instant]) => instant.toISOString())).toEqual([
      '2026-03-20T10:00:00.000Z',
      '2026-03-20T12:00:00.000Z',
    ]);
  });

  test('converts a typed wall clock to the instant in the place time zone', () => {
    const { onChange } = renderControl();

    fireEvent.change(dateInput(), { target: { value: '2026-03-20T22:30' } });

    expect(onChange).toHaveBeenCalledWith(new Date('2026-03-20T21:30:00Z'));
  });

  test('calls onNow from the Now button', () => {
    const { onNow, onChange } = renderControl();

    fireEvent.click(screen.getByRole('button', { name: 'Now' }));

    expect(onNow).toHaveBeenCalledOnce();
    expect(onChange).not.toHaveBeenCalled();
  });

  test('ignores an empty input value', () => {
    const { onChange } = renderControl();

    fireEvent.change(dateInput(), { target: { value: '' } });

    expect(onChange).not.toHaveBeenCalled();
  });
});
