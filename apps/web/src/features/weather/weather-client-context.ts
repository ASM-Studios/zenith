import type { WeatherClient } from '@zenith/weather';
import { createContext } from 'react';

export const WeatherClientContext = createContext<WeatherClient | null>(null);
