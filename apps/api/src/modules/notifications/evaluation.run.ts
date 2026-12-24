import type { LightPollutionGrid } from '@zenith/core';
import type { Cache } from '@zenith/cache';
import type { WeatherService } from '@zenith/weather';
import type { ExpoClient } from './expo.client.ts';
import { deliverRule, type DeliveryOutcome, type DeliveryTarget } from './push.delivery.ts';
import { createRunReadings } from './readings.run.ts';
import {
  assessIndicatorRule,
  assessKpRule,
  assessWarningRule,
  type Assessment,
  type AssessmentContext,
} from './rules.assess.ts';
import { listEnabledIndicatorRules, listEnabledKpRules, listEnabledWarningRules } from './rules.enabled.ts';

export interface EvaluationDependencies {
  cache: Cache;
  weather: WeatherService;
  lightPollutionGrid?: LightPollutionGrid;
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

export async function runEvaluation({
  cache,
  weather,
  lightPollutionGrid,
  expo,
  logger,
  now = () => new Date(),
}: EvaluationDependencies) {
  const summary = emptySummary();
  const context = { readings: createRunReadings({ cache, weather, logger, now }), lightPollutionGrid, now: now() };

  async function outcomeOf<Rule extends DeliveryTarget>(
    rule: Rule,
    assess: (rule: Rule, context: AssessmentContext) => Promise<Assessment>,
  ) {
    try {
      const assessment = await assess(rule, context);
      return assessment.status === 'fires' ? await deliverRule(rule, assessment.content, expo) : assessment.status;
    } catch (error) {
      logger.error({ err: error, ruleId: rule.id }, 'notification delivery failed');
      return 'errored';
    }
  }

  async function evaluateKind<Rule extends DeliveryTarget>(
    listRules: () => PromiseLike<Rule[]>,
    assess: (rule: Rule, context: AssessmentContext) => Promise<Assessment>,
  ) {
    await Promise.all(
      (await listRules()).map(async (rule) => {
        const outcome = await outcomeOf(rule, assess);
        if (outcome !== 'quiet') {
          summary[outcome] += 1;
        }
      }),
    );
  }

  await Promise.all([
    evaluateKind(listEnabledKpRules, assessKpRule),
    evaluateKind(listEnabledIndicatorRules, assessIndicatorRule),
    evaluateKind(listEnabledWarningRules, assessWarningRule),
  ]);
  return summary;
}
