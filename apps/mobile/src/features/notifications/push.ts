import Constants from 'expo-constants';
import { isRunningInExpoGo } from 'expo';
import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { api } from '../../api/api.ts';
import { createDeviceRemote } from './device-remote.ts';
import { pushProjectId } from './push-config.ts';
import { createPushDevice, type PushOs } from './push-device.ts';
import { createPushRegistration } from './push-registration.ts';
import { createPushStore } from './push-store.ts';

const alertsChannelId = 'alerts';

const os: PushOs = Platform.OS === 'ios' ? 'ios' : 'android';

const device = createPushDevice({
  notifications: Notifications,
  createChannel: () =>
    Notifications.setNotificationChannelAsync(alertsChannelId, {
      name: 'Alerts',
      importance: Notifications.AndroidImportance.HIGH,
    }),
  os,
  expoGo: isRunningInExpoGo(),
  projectId: pushProjectId(Constants),
});

export const push = createPushRegistration({
  device,
  remote: createDeviceRemote(api, os),
  store: createPushStore(SecureStore),
});
