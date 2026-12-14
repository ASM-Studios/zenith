import { boolean, check, foreignKey, integer, pgTable, real, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';
import { user } from './auth.ts';
import { location } from './locations.ts';

export const notificationRule = pgTable(
  'notification_rule',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: ['kp_at_least', 'indicator_at_least', 'warning_at_least'] }).notNull(),
    threshold: real('threshold'),
    minSeverity: text('min_severity', { enum: ['minor', 'moderate', 'severe', 'extreme'] }),
    locationId: uuid('location_id'),
    cooldownMinutes: integer('cooldown_minutes').default(180).notNull(),
    enabled: boolean('enabled').default(true).notNull(),
    lastNotifiedAt: timestamp('last_notified_at', { withTimezone: true }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    foreignKey({
      name: 'notification_rule_location_owner_fk',
      columns: [table.locationId, table.userId],
      foreignColumns: [location.id, location.userId],
    }).onDelete('cascade'),
    check(
      'notification_rule_shape_check',
      sql`(${table.kind} = 'kp_at_least' and ${table.threshold} is not null and ${table.minSeverity} is null and ${table.locationId} is null)
        or (${table.kind} = 'indicator_at_least' and ${table.threshold} is not null and ${table.minSeverity} is null and ${table.locationId} is not null)
        or (${table.kind} = 'warning_at_least' and ${table.threshold} is null and ${table.minSeverity} is not null and ${table.locationId} is not null)`,
    ),
  ],
);
