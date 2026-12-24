const HOUR_MS = 3_600_000;
const startMs = Date.UTC(2026, 0, 15, 21, 0, 0);
const sampleTime = new Date(startMs).toISOString();

const sampleCurrent = {
  time: sampleTime,
  condition: 'clear',
  temperatureCelsius: -2,
  apparentTemperatureCelsius: -5,
  relativeHumidityPercent: 78,
  dewPointCelsius: -5.5,
  pressureHpa: 1024,
  windSpeedKmh: 8,
  windGustKmh: 15,
  windDirectionDegrees: 45,
  precipitationMm: 0,
  cloudCoverPercent: 5,
  visibilityMeters: 30_000,
  uvIndex: 0,
  isDay: false,
};

function sampleHour(index: number) {
  const cloudy = index >= 24;
  return {
    ...sampleCurrent,
    time: new Date(startMs + index * HOUR_MS).toISOString(),
    condition: cloudy ? 'cloudy' : 'clear',
    temperatureCelsius: -2 + (index % 24) / 4,
    cloudCoverPercent: cloudy ? 90 : 5,
    precipitationProbabilityPercent: cloudy ? 40 : 0,
    cloudCoverLowPercent: cloudy ? 70 : 0,
    cloudCoverMidPercent: cloudy ? 50 : 0,
    cloudCoverHighPercent: cloudy ? 30 : 5,
  };
}

function sampleDay(index: number) {
  return {
    date: new Date(startMs + index * 24 * HOUR_MS).toISOString().slice(0, 10),
    condition: index % 2 === 0 ? 'clear' : 'partly-cloudy',
    temperatureMinCelsius: -4 + index,
    temperatureMaxCelsius: 4 + index,
    precipitationSumMm: 0,
    precipitationProbabilityMaxPercent: 10,
    windSpeedMaxKmh: 20,
    windGustMaxKmh: 35,
    uvIndexMax: 1,
  };
}

const sampleData: Record<string, unknown> = {
  '/api/weather/current': sampleCurrent,
  '/api/weather/hourly': Array.from({ length: 48 }, (_, index) => sampleHour(index)),
  '/api/weather/daily': Array.from({ length: 7 }, (_, index) => sampleDay(index)),
};

const sampleProvider = {
  id: 'open-meteo',
  attribution: {
    name: 'Open-Meteo',
    url: 'https://open-meteo.com',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  },
};

const sampleSources = [
  sampleProvider,
  {
    id: 'met-norway',
    attribution: {
      name: 'MET Norway',
      url: 'https://api.met.no',
      licence: 'CC BY 4.0',
      licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
    },
  },
];

export function weatherReading(pathname: string): unknown {
  if (pathname === '/api/weather/sources') {
    return { sources: sampleSources };
  }
  const data = sampleData[pathname];
  if (data === undefined) {
    return undefined;
  }
  return { data, provider: sampleProvider, updatedAt: sampleTime, status: 'fresh' };
}
