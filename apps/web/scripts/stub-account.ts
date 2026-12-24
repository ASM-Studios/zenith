const sampleRules = [
  {
    id: 'kp',
    kind: 'kp_at_least',
    threshold: 5,
    minSeverity: null,
    locationId: null,
    cooldownMinutes: 180,
    enabled: true,
  },
  {
    id: 'warning',
    kind: 'warning_at_least',
    threshold: null,
    minSeverity: 'severe',
    locationId: 'paris',
    cooldownMinutes: 360,
    enabled: false,
  },
];

const sampleData: Record<string, unknown> = {
  '/api/me/preferences': { sourcePreferences: {} },
  '/api/me/notification-rules': { rules: sampleRules },
  '/api/auth/verify-email': { status: true },
};

export function accountReading(pathname: string, method: string): unknown {
  return method === 'GET' ? sampleData[pathname] : undefined;
}
