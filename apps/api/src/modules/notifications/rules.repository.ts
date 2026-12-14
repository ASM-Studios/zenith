import { and, asc, count, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { location, notificationRule } from '../../db/schema/index.ts';
import { maxRulesPerUser, type RuleInput } from './rules.schema.ts';

const columns = {
  id: notificationRule.id,
  kind: notificationRule.kind,
  threshold: notificationRule.threshold,
  minSeverity: notificationRule.minSeverity,
  locationId: notificationRule.locationId,
  cooldownMinutes: notificationRule.cooldownMinutes,
  enabled: notificationRule.enabled,
};

type RuleValues = Omit<typeof notificationRule.$inferInsert, 'id' | 'userId' | 'createdAt'>;

function valuesOf(input: RuleInput): RuleValues {
  const base = { kind: input.kind, cooldownMinutes: input.cooldownMinutes, enabled: input.enabled };
  if (input.kind === 'kp_at_least') {
    return { ...base, threshold: input.threshold, minSeverity: null, locationId: null };
  }
  if (input.kind === 'indicator_at_least') {
    return { ...base, threshold: input.threshold, minSeverity: null, locationId: input.locationId };
  }
  return { ...base, threshold: null, minSeverity: input.minSeverity, locationId: input.locationId };
}

async function ownsLocation(userId: string, locationId: string | null) {
  if (locationId === null) return true;
  const rows = await db
    .select({ id: location.id })
    .from(location)
    .where(and(eq(location.id, locationId), eq(location.userId, userId)));
  return rows.length > 0;
}

export function listRules(userId: string) {
  return db
    .select(columns)
    .from(notificationRule)
    .where(eq(notificationRule.userId, userId))
    .orderBy(asc(notificationRule.createdAt), asc(notificationRule.id));
}

export type CreateOutcome =
  | { status: 'created'; rule: Awaited<ReturnType<typeof listRules>>[number] }
  | { status: 'unknown_location' }
  | { status: 'limit_reached' };

export async function createRule(userId: string, input: RuleInput): Promise<CreateOutcome> {
  const values = valuesOf(input);
  if (!(await ownsLocation(userId, values.locationId ?? null))) return { status: 'unknown_location' };
  return db.transaction(async (tx) => {
    const [counted] = await tx
      .select({ total: count() })
      .from(notificationRule)
      .where(eq(notificationRule.userId, userId));
    if ((counted?.total ?? 0) >= maxRulesPerUser) return { status: 'limit_reached' as const };
    const [rule] = await tx
      .insert(notificationRule)
      .values({ ...values, userId })
      .returning(columns);
    return rule ? { status: 'created' as const, rule } : { status: 'limit_reached' as const };
  });
}

export type UpdateOutcome =
  { status: 'updated'; rule: Awaited<ReturnType<typeof listRules>>[number] } | { status: 'not_found' };

export async function updateRule(userId: string, id: string, input: RuleInput): Promise<UpdateOutcome> {
  const values = valuesOf(input);
  if (!(await ownsLocation(userId, values.locationId ?? null))) return { status: 'not_found' };
  const [rule] = await db
    .update(notificationRule)
    .set(values)
    .where(and(eq(notificationRule.id, id), eq(notificationRule.userId, userId)))
    .returning(columns);
  return rule ? { status: 'updated', rule } : { status: 'not_found' };
}

export async function deleteRule(userId: string, id: string) {
  const deleted = await db
    .delete(notificationRule)
    .where(and(eq(notificationRule.id, id), eq(notificationRule.userId, userId)))
    .returning({ id: notificationRule.id });
  return deleted.length > 0;
}
