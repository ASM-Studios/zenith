export type PushOs = 'ios' | 'android';

type PushAvailability = 'ready' | 'unconfigured' | 'unsupported';

export type PushPermission = 'granted' | 'undetermined' | 'denied' | 'blocked';

type PermissionAnswer = { granted: boolean; canAskAgain: boolean; status: string };

export type NotificationsApi = {
  getPermissionsAsync(): Promise<PermissionAnswer>;
  requestPermissionsAsync(): Promise<PermissionAnswer>;
  getExpoPushTokenAsync(options: {
    projectId: string;
    devicePushToken?: { type: PushOs; data: string };
  }): Promise<{ data: string }>;
  setAutoServerRegistrationEnabledAsync(enabled: boolean): Promise<void>;
  unregisterForNotificationsAsync(): Promise<void>;
};

type PushDeviceOptions = {
  notifications: NotificationsApi;
  createChannel: () => Promise<unknown>;
  os: PushOs;
  expoGo: boolean;
  projectId: string | null;
};

function permissionOf({ granted, canAskAgain, status }: PermissionAnswer): PushPermission {
  if (granted) {
    return 'granted';
  }
  if (status === 'undetermined') {
    return 'undetermined';
  }
  return canAskAgain ? 'denied' : 'blocked';
}

function availabilityOf(os: PushOs, expoGo: boolean, projectId: string | null): PushAvailability {
  if (os === 'android' && expoGo) {
    return 'unsupported';
  }
  return projectId === null ? 'unconfigured' : 'ready';
}

export function createPushDevice({ notifications, createChannel, os, expoGo, projectId }: PushDeviceOptions) {
  async function prepareChannel() {
    if (os === 'android') {
      await createChannel();
    }
  }

  return {
    availability: availabilityOf(os, expoGo, projectId),
    permission: async () => permissionOf(await notifications.getPermissionsAsync()),
    requestPermission: async () => {
      await prepareChannel();
      return permissionOf(await notifications.requestPermissionsAsync());
    },
    expoToken: async (nativeToken?: string) => {
      if (projectId === null) {
        throw new Error('push notifications have no project id');
      }
      await prepareChannel();
      const { data } = await notifications.getExpoPushTokenAsync({
        projectId,
        ...(nativeToken === undefined ? {} : { devicePushToken: { type: os, data: nativeToken } }),
      });
      return data;
    },
    silence: async () => {
      await notifications.setAutoServerRegistrationEnabledAsync(false).catch(() => undefined);
      await notifications.unregisterForNotificationsAsync();
    },
  };
}

export type PushDevice = ReturnType<typeof createPushDevice>;
