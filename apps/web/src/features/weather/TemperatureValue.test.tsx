import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test } from 'vitest';
import { TemperatureValue } from './TemperatureValue.tsx';

afterEach(cleanup);

function hueOf(text: string): string {
  return screen.getByText(text).style.getPropertyValue('--temperature-hue');
}

describe('temperature value', () => {
  test('keeps the formatted temperature as text', () => {
    render(<TemperatureValue celsius={21.6} language="en" />);

    expect(screen.getByText('22°C').className).toBe('temperature-value');
  });

  test('colours a cold temperature blue and a hot one red', () => {
    render(
      <>
        <TemperatureValue celsius={-5} language="en" />
        <TemperatureValue celsius={35} language="en" />
      </>,
    );

    expect(hueOf('-5°C')).toBe('240');
    expect(hueOf('35°C')).toBe('0');
  });
});
