export type Body = 'sun' | 'moon';

export type Twilight = 'civil' | 'nautical' | 'astronomical';

export interface RiseSet {
  rises: Date[];
  sets: Date[];
}

export interface TwilightTimes {
  dawns: Date[];
  dusks: Date[];
}

export interface MoonIllumination {
  phaseAngle: number;
  fraction: number;
}

export interface HorizontalPosition {
  altitude: number;
  azimuth: number;
}

export interface EquatorialPosition {
  raDeg: number;
  decDeg: number;
}
