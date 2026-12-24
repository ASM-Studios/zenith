export const demoAccount = { email: 'demo@example.com', name: 'Demo' };

export const demoLocations = [
  { name: 'Paris', latitude: 48.8566, longitude: 2.3522 },
  { name: 'Tromsø', latitude: 69.6492, longitude: 18.9553 },
  { name: 'Reykjavik', latitude: 64.1466, longitude: -21.9426 },
];

export const demoSourcePreferences = { weather: 'met-norway' };

export const demoRules = [
  { kind: 'kp_at_least', threshold: 6 },
  { kind: 'indicator_at_least', threshold: 60, locationName: 'Tromsø' },
  { kind: 'warning_at_least', minSeverity: 'severe', locationName: 'Paris' },
];
