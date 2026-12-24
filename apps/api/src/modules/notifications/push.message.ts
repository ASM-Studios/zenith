import type { Alert, AlertSeverity } from '@zenith/core';

export interface PushContent {
  title: string;
  body: string;
}

const SEVERITY_NAMES: Record<AlertSeverity, string> = {
  minor: 'Minor',
  moderate: 'Moderate',
  severe: 'Severe',
  extreme: 'Extreme',
};

export function kpMessage(kp: number): PushContent {
  return {
    title: `Kp index at ${kp}`,
    body: `Geomagnetic activity reached Kp ${kp}. The aurora may be visible tonight.`,
  };
}

export function indicatorMessage(place: string, auroraScore: number): PushContent {
  return {
    title: `Aurora indicator at ${auroraScore}%`,
    body: `The aurora indicator for ${place} is at ${auroraScore}% this hour. The aurora may be visible now.`,
  };
}

export function warningMessage(place: string, alert: Pick<Alert, 'severity' | 'title'>): PushContent {
  return {
    title: `${SEVERITY_NAMES[alert.severity]} weather warning`,
    body: `In force for ${place}: ${alert.title}`,
  };
}
