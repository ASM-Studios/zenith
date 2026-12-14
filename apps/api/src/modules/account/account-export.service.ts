import { loadAccountRecords } from './account-export.repository.ts';

export async function exportAccount(userId: string, exportedAt: Date) {
  const { profile, sessions, signInMethods, locations, preferences, notificationRules, notificationDevices } =
    await loadAccountRecords(userId);
  return {
    exportedAt,
    profile: profile[0],
    sessions,
    signInMethods,
    locations,
    notificationRules,
    notificationDevices,
    preferences: preferences[0] ?? { sourcePreferences: {}, updatedAt: null },
  };
}
