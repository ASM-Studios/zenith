const sampleTime = new Date(Date.UTC(2026, 0, 15, 21, 0, 0)).toISOString();
const forecastTime = new Date(Date.UTC(2026, 0, 15, 21, 40, 0)).toISOString();

const noaa = {
  id: 'noaa-swpc',
  attribution: {
    name: 'NOAA Space Weather Prediction Center',
    url: 'https://www.swpc.noaa.gov',
    licence: 'Public domain',
    licenceUrl: 'https://www.weather.gov/disclaimer',
  },
};

function ovalCentre(hemisphere: 1 | -1, longitude: number): number {
  const tilt = Math.cos(((longitude + 100) * Math.PI) / 180);
  return hemisphere * (67 - 5 * tilt);
}

function sampleOvalPoints() {
  const points = [];
  for (const hemisphere of [1, -1] as const) {
    for (let longitude = -179; longitude <= 180; longitude += 1) {
      const centre = ovalCentre(hemisphere, longitude);
      for (let offset = -6; offset <= 6; offset += 1) {
        const probabilityPercent = Math.round(45 * Math.exp(-(offset * offset) / 8));
        if (probabilityPercent > 0) {
          points.push({ latitude: Math.round(centre) + offset, longitude, probabilityPercent });
        }
      }
    }
  }
  return points;
}

export const auroraOvalPath = '/api/space-weather/aurora/oval';

export const auroraProbabilityPath = '/api/space-weather/aurora/probability';

function noaaReading(data: object): unknown {
  return {
    data: { observationTime: sampleTime, forecastTime, ...data },
    provider: noaa,
    updatedAt: sampleTime,
    status: 'fresh',
  };
}

export function auroraOvalReading(): unknown {
  return noaaReading({ points: sampleOvalPoints() });
}

export function auroraProbabilityReading(): unknown {
  return noaaReading({ probabilityPercent: 3.5 });
}
