export const toRadians = (degrees: number): number => (degrees * Math.PI) / 180;

export const toDegrees = (radians: number): number => (radians * 180) / Math.PI;

export const normalizeDegrees = (degrees: number): number => ((degrees % 360) + 360) % 360;
