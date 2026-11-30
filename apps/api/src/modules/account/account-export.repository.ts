import { asc, eq } from 'drizzle-orm';
import { db } from '../../db/index.ts';
import { account, location, session, user, userPreference } from '../../db/schema/index.ts';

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

export async function exportAccount(userId: string, exportedAt: Date) {
  const [[profile], sessions, signInMethods, locations, [preferences]] = await Promise.all([
    profileOf(userId),
    sessionsOf(userId),
    signInMethodsOf(userId),
    locationsOf(userId),
    preferencesOf(userId),
  ]);
  return {
    exportedAt,
    profile,
    sessions,
    signInMethods,
    locations,
    preferences: preferences ?? { sourcePreferences: {}, updatedAt: null },
  };
}
