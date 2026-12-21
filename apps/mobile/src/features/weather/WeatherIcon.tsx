import Svg, { G, Path } from 'react-native-svg';
import { iconShapes, type IconName } from './icon-shapes.ts';

type WeatherIconProps = { name: IconName; size: number; color?: string };

export function WeatherIcon({ name, size, color }: WeatherIconProps) {
  const shape = iconShapes[name];
  const stroke = shape.color ?? color ?? '#000000';
  const scale = 20 / shape.grid;
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none" accessible={false}>
      <G scale={scale} stroke={stroke} strokeWidth={2 / scale} strokeLinecap="round" strokeLinejoin="round">
        {shape.paths.map((d) => (
          <Path key={d} d={d} />
        ))}
      </G>
    </Svg>
  );
}
