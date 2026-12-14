import { and, eq, sql } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { notificationRule } from '../../db/schema/index.ts';

export interface Claim {
  ruleId: string;
  previous: string | null;
  claimed: string;
}

interface ClaimRow extends Record<string, unknown> {
  previous: string | null;
  claimed: string;
}

export async function claimRule(ruleId: string): Promise<Claim | undefined> {
  const rows = await db.execute<ClaimRow>(sql`
    WITH prev AS (
      SELECT id, last_notified_at FROM notification_rule WHERE id = ${ruleId} FOR UPDATE
    )
    UPDATE notification_rule r
    SET last_notified_at = now()
    FROM prev
    WHERE r.id = prev.id
      AND r.enabled
      AND (prev.last_notified_at IS NULL OR prev.last_notified_at < now() - make_interval(mins => r.cooldown_minutes))
    RETURNING prev.last_notified_at::text AS previous, r.last_notified_at::text AS claimed
  `);
  const row = rows[0];
  return row ? { ruleId, previous: row.previous, claimed: row.claimed } : undefined;
}

export async function releaseClaim(claim: Claim) {
  await db
    .update(notificationRule)
    .set({ lastNotifiedAt: claim.previous === null ? null : sql`${claim.previous}::timestamptz` })
    .where(
      and(
        eq(notificationRule.id, claim.ruleId),
        sql`${notificationRule.lastNotifiedAt} = ${claim.claimed}::timestamptz`,
      ),
    );
}
