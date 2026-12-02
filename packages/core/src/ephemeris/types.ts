export type Body = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter' | 'saturn' | 'uranus' | 'neptune';

export type Planet = Exclude<Body, 'sun' | 'moon'>;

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

export type Visibility = 'morning' | 'evening';

export interface PlanetAppearance {
  magnitude: number;
  elongation: number;
  visibility: Visibility;
}
