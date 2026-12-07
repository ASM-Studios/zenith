export const paris = { latitude: 48.8566, longitude: 2.3522 };
export const sydney = { latitude: -33.8688, longitude: 151.2093 };
export const tromso = { latitude: 69.65, longitude: 18.96 };
export const equatorOrigin = { latitude: 0, longitude: 0 };

export const minutesBetween = (a: Date, b: Date): number => Math.abs(a.getTime() - b.getTime()) / 60_000;

export const utcDay = (iso: string) => ({ from: new Date(`${iso}T00:00:00Z`), to: new Date(`${iso}T23:59:59Z`) });
