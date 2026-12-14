import { ALERT_SEVERITIES, KpIndexSchema, PercentSchema } from '@zenith/core';
import { z } from 'zod';

export const maxRulesPerUser = 20;

const common = {
  cooldownMinutes: z.number().int().min(5).max(1440).default(180),
  enabled: z.boolean().default(true),
};

const kpRule = z.object({
  ...common,
  kind: z.literal('kp_at_least'),
  threshold: KpIndexSchema,
});

const indicatorRule = z.object({
  ...common,
  kind: z.literal('indicator_at_least'),
  threshold: PercentSchema,
  locationId: z.uuid(),
});

const warningRule = z.object({
  ...common,
  kind: z.literal('warning_at_least'),
  minSeverity: z.enum(ALERT_SEVERITIES),
  locationId: z.uuid(),
});

export const ruleBody = z.discriminatedUnion('kind', [kpRule, indicatorRule, warningRule]);

export const ruleParams = z.object({ id: z.uuid() });

export type RuleInput = z.infer<typeof ruleBody>;
