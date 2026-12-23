import type { LightPollutionGrid } from '@zenith/core';
import { currentIndicatorHour } from '../indicator/indicator.hours.ts';
import { indicatorMessage, kpMessage, warningMessage, type PushContent } from './push.message.ts';
import type { ReadingOutcome } from './readings.outcome.ts';
import type { RunReadings } from './readings.run.ts';
import type { EnabledIndicatorRule, EnabledWarningRule } from './rules.enabled.ts';
import { firingAlert, indicatorRuleFires, kpRuleFires, type ThresholdRuleView } from './rules.evaluate.ts';

export type Assessment = { status: 'fires'; content: PushContent } | { status: 'quiet' | 'skipped' | 'errored' };

export interface AssessmentContext {
  readings: RunReadings;
  lightPollutionGrid?: LightPollutionGrid;
  now: Date;
}

const quiet: Assessment = { status: 'quiet' };
const skipped: Assessment = { status: 'skipped' };

const withoutData = ({ status }: Exclude<ReadingOutcome<unknown>, { status: 'ready' }>): Assessment =>
  status === 'failed' ? { status: 'errored' } : skipped;

export async function assessKpRule(rule: ThresholdRuleView, { readings }: AssessmentContext): Promise<Assessment> {
  const reading = await readings.kp();
  if (reading.status !== 'ready') {
    return withoutData(reading);
  }
  const { kp } = reading.data.current;
  return kpRuleFires(rule, { kp }) ? { status: 'fires', content: kpMessage(kp) } : quiet;
}

export async function assessIndicatorRule(
  rule: EnabledIndicatorRule,
  { readings, lightPollutionGrid, now }: AssessmentContext,
): Promise<Assessment> {
  if (!lightPollutionGrid) {
    return skipped;
  }
  const raster = await readings.auroraRaster();
  if (raster.status !== 'ready') {
    return withoutData(raster);
  }
  const point = { latitude: rule.latitude, longitude: rule.longitude };
  const hourly = await readings.hourly(point);
  if (hourly.status !== 'ready') {
    return withoutData(hourly);
  }
  const score = currentIndicatorHour(point, {
    hourly: hourly.data,
    raster: raster.data,
    lightPollution: lightPollutionGrid,
    now,
  })?.auroraScore;
  if (score === undefined || score === null) {
    return skipped;
  }
  return indicatorRuleFires(rule, score) ? { status: 'fires', content: indicatorMessage(rule.place, score) } : quiet;
}

export async function assessWarningRule(
  rule: EnabledWarningRule,
  { readings, now }: AssessmentContext,
): Promise<Assessment> {
  const alerts = await readings.alerts({ latitude: rule.latitude, longitude: rule.longitude });
  if (alerts.status !== 'ready') {
    return withoutData(alerts);
  }
  const alert = firingAlert(rule, alerts.data, now);
  return alert ? { status: 'fires', content: warningMessage(rule.place, alert) } : quiet;
}
