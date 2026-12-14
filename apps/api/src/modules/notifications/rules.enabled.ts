import { and, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { notificationRule } from '../../db/schema/index.ts';

export function listEnabledKpRules() {
  return db
    .select({
      id: notificationRule.id,
      userId: notificationRule.userId,
      threshold: notificationRule.threshold,
    })
    .from(notificationRule)
    .where(and(eq(notificationRule.enabled, true), eq(notificationRule.kind, 'kp_at_least')));
}
