import type { WeatherCondition } from '@zenith/core';
import type { LucideIcon } from 'lucide-react';
import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudHail,
  CloudLightning,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  CloudSunRain,
  Snowflake,
  Sun,
  SunDim,
} from 'lucide-react';

export type ConditionTone = 'sun' | 'cloud' | 'fog' | 'rain' | 'ice' | 'snow' | 'storm';

export const CONDITION_ICONS: Record<WeatherCondition, { icon: LucideIcon; tone: ConditionTone }> = {
  clear: { icon: Sun, tone: 'sun' },
  'mostly-clear': { icon: SunDim, tone: 'sun' },
  'partly-cloudy': { icon: CloudSun, tone: 'cloud' },
  cloudy: { icon: Cloud, tone: 'cloud' },
  fog: { icon: CloudFog, tone: 'fog' },
  drizzle: { icon: CloudDrizzle, tone: 'rain' },
  rain: { icon: CloudRain, tone: 'rain' },
  'heavy-rain': { icon: CloudRainWind, tone: 'rain' },
  'freezing-rain': { icon: CloudRain, tone: 'ice' },
  sleet: { icon: CloudHail, tone: 'ice' },
  snow: { icon: Snowflake, tone: 'snow' },
  'rain-showers': { icon: CloudSunRain, tone: 'rain' },
  'snow-showers': { icon: CloudSnow, tone: 'snow' },
  thunderstorm: { icon: CloudLightning, tone: 'storm' },
};
