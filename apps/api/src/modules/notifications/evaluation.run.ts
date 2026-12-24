import { KpSchema } from '@zenith/core';
import type { Cache } from '@zenith/cache';
import type { ExpoClient } from './expo.client.ts';
import { deliverRule, type DeliveryOutcome } from './push.delivery.ts';
import { kpMessage } from './push.message.ts';
import { listEnabledKpRules } from './rules.enabled.ts';
import { kpRuleFires } from './rules.evaluate.ts';
import { readSpaceWeather, type SpaceWeatherReadOptions } from '../space/space.read.ts';

export interface EvaluationDependencies {
  cache: Cache;
  source: SpaceWeatherReadOptions['source'];
  expo: ExpoClient;
  now?: () => Date;
  logger: { error(obj: object, msg: string): void };
}

export type EvaluationSummary = Record<DeliveryOutcome | 'errored' | 'skipped', number>;

const emptySummary = (): EvaluationSummary => ({
  sent: 0,
  cooldown: 0,
  no_device: 0,
  failed: 0,
  errored: 0,
  skipped: 0,
});

export async function runEvaluation({ cache, source, expo, logger, now = () => new Date() }: EvaluationDependencies) {
  const summary = emptySummary();
  const reading = await readSpaceWeather({ cache, source, now }, 'kp', KpSchema);
  if (!reading || reading.status !== 'fresh') {
    summary.skipped += 1;
    return summary;
  }
  const readings = { kp: reading.data.current.kp };
  const firing = (await listEnabledKpRules()).filter((rule) => kpRuleFires(rule, readings));
  await Promise.all(
    firing.map(async (rule) => {
      try {
        summary[await deliverRule(rule, kpMessage(readings.kp), expo)] += 1;
      } catch (error) {
        logger.error({ err: error, ruleId: rule.id }, 'notification delivery failed');
        summary.errored += 1;
      }
    }),
  );
  return summary;
}
