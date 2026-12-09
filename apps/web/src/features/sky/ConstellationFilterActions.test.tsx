import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { i18nFor } from '../../i18n/i18n.ts';
import { ConstellationFilterActions } from './ConstellationFilterActions.tsx';

afterEach(cleanup);

describe('constellation filter actions', () => {
  test('shows and hides every constellation', () => {
    const onShowAll = vi.fn<() => void>();
    const onHideAll = vi.fn<() => void>();
    render(
      <I18nextProvider i18n={i18nFor('en')}>
        <ConstellationFilterActions onShowAll={onShowAll} onHideAll={onHideAll} />
      </I18nextProvider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Show all' }));
    expect(onShowAll).toHaveBeenCalledTimes(1);
    expect(onHideAll).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Hide all' }));
    expect(onHideAll).toHaveBeenCalledTimes(1);
    expect(onShowAll).toHaveBeenCalledTimes(1);
  });
});
