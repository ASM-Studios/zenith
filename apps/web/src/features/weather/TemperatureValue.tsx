import { hueStyle, temperatureHue } from './temperature-hue.ts';
import { formatTemperature } from './weather-format.ts';

export function TemperatureValue({ celsius, language }: { celsius: number; language: string }) {
  return (
    <span className="temperature-value" style={hueStyle(temperatureHue(celsius))}>
      {formatTemperature(celsius, language)}
    </span>
  );
}
