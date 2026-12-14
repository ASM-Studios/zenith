import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { notificationDevice } from '../../db/schema/index.ts';

const columns = {
  id: notificationDevice.id,
  expoPushToken: notificationDevice.expoPushToken,
  platform: notificationDevice.platform,
  createdAt: notificationDevice.createdAt,
};

export function listDevices(userId: string) {
  return db
    .select(columns)
    .from(notificationDevice)
    .where(eq(notificationDevice.userId, userId))
    .orderBy(asc(notificationDevice.createdAt), asc(notificationDevice.id));
}

export async function registerDevice(userId: string, token: string, platform: 'ios' | 'android') {
  const [device] = await db
    .insert(notificationDevice)
    .values({ userId, expoPushToken: token, platform })
    .onConflictDoUpdate({
      target: notificationDevice.expoPushToken,
      set: { userId, platform, updatedAt: new Date() },
    })
    .returning(columns);
  return device;
}

export async function deleteDevice(userId: string, token: string) {
  const deleted = await db
    .delete(notificationDevice)
    .where(and(eq(notificationDevice.userId, userId), eq(notificationDevice.expoPushToken, token)))
    .returning({ id: notificationDevice.id });
  return deleted.length > 0;
}
