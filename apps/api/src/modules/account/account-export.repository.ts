import { asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import {
  account,
  location,
  notificationDevice,
  notificationRule,
  session,
  user,
  userPreference,
} from '../../db/schema/index.ts';

function profileOf(userId: string) {
  return db
    .select({
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })
    .from(user)
    .where(eq(user.id, userId));
}

function sessionsOf(userId: string) {
  return db
    .select({
      createdAt: session.createdAt,
      expiresAt: session.expiresAt,
      ipAddress: session.ipAddress,
      userAgent: session.userAgent,
    })
    .from(session)
    .where(eq(session.userId, userId))
    .orderBy(asc(session.createdAt));
}

function signInMethodsOf(userId: string) {
  return db
    .select({ providerId: account.providerId, createdAt: account.createdAt })
    .from(account)
    .where(eq(account.userId, userId))
    .orderBy(asc(account.createdAt));
}

function locationsOf(userId: string) {
  return db
    .select({
      name: location.name,
      latitude: location.latitude,
      longitude: location.longitude,
      createdAt: location.createdAt,
    })
    .from(location)
    .where(eq(location.userId, userId))
    .orderBy(asc(location.createdAt), asc(location.id));
}

function preferencesOf(userId: string) {
  return db
    .select({ sourcePreferences: userPreference.sourcePreferences, updatedAt: userPreference.updatedAt })
    .from(userPreference)
    .where(eq(userPreference.userId, userId));
}

function notificationRulesOf(userId: string) {
  return db
    .select({
      kind: notificationRule.kind,
      threshold: notificationRule.threshold,
      minSeverity: notificationRule.minSeverity,
      locationId: notificationRule.locationId,
      cooldownMinutes: notificationRule.cooldownMinutes,
      enabled: notificationRule.enabled,
      createdAt: notificationRule.createdAt,
    })
    .from(notificationRule)
    .where(eq(notificationRule.userId, userId))
    .orderBy(asc(notificationRule.createdAt), asc(notificationRule.id));
}

function notificationDevicesOf(userId: string) {
  return db
    .select({
      expoPushToken: notificationDevice.expoPushToken,
      platform: notificationDevice.platform,
      createdAt: notificationDevice.createdAt,
    })
    .from(notificationDevice)
    .where(eq(notificationDevice.userId, userId))
    .orderBy(asc(notificationDevice.createdAt), asc(notificationDevice.id));
}

export async function loadAccountRecords(userId: string) {
  const [profile, sessions, signInMethods, locations, preferences, notificationRules, notificationDevices] =
    await Promise.all([
      profileOf(userId),
      sessionsOf(userId),
      signInMethodsOf(userId),
      locationsOf(userId),
      preferencesOf(userId),
      notificationRulesOf(userId),
      notificationDevicesOf(userId),
    ]);
  return { profile, sessions, signInMethods, locations, preferences, notificationRules, notificationDevices };
}
