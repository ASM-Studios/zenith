import { and, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { location, notificationRule } from '../../db/schema/index.ts';

const target = { id: notificationRule.id, userId: notificationRule.userId };
const place = { place: location.name, latitude: location.latitude, longitude: location.longitude };
const ownedLocation = and(eq(location.id, notificationRule.locationId), eq(location.userId, notificationRule.userId));

const enabledOfKind = (kind: typeof notificationRule.$inferSelect.kind) =>
  and(eq(notificationRule.enabled, true), eq(notificationRule.kind, kind));

export function listEnabledKpRules() {
  return db
    .select({ ...target, threshold: notificationRule.threshold })
    .from(notificationRule)
    .where(enabledOfKind('kp_at_least'));
}

export function listEnabledIndicatorRules() {
  return db
    .select({ ...target, ...place, threshold: notificationRule.threshold })
    .from(notificationRule)
    .innerJoin(location, ownedLocation)
    .where(enabledOfKind('indicator_at_least'));
}

export function listEnabledWarningRules() {
  return db
    .select({ ...target, ...place, minSeverity: notificationRule.minSeverity })
    .from(notificationRule)
    .innerJoin(location, ownedLocation)
    .where(enabledOfKind('warning_at_least'));
}

export type EnabledIndicatorRule = Awaited<ReturnType<typeof listEnabledIndicatorRules>>[number];
export type EnabledWarningRule = Awaited<ReturnType<typeof listEnabledWarningRules>>[number];
