import { renderHook } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { useSourcePreferences } from './useSourcePreferences.ts';

test('useSourcePreferences refuses to run outside a SourcePreferencesProvider', () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);

  expect(() => renderHook(() => useSourcePreferences())).toThrow(
    'useSourcePreferences needs a SourcePreferencesProvider',
  );
});
