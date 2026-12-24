import { ApiError } from '../../api/api-error.ts';
import type { ApiClient } from '../../api/client.ts';
import type { PushOs } from './push-device.ts';

const devicesPath = '/api/me/notification-devices';

export type DeviceRemote = {
  register(token: string): Promise<void>;
  remove(token: string): Promise<void>;
};

function isUnknownDevice(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export function createDeviceRemote(api: Pick<ApiClient, 'post' | 'delete'>, platform: PushOs): DeviceRemote {
  return {
    register: (token) => api.post(devicesPath, { token, platform }, () => undefined),
    remove: async (token) => {
      const removed = await api.delete(`${devicesPath}/${encodeURIComponent(token)}`).then(() => true, isUnknownDevice);
      if (!removed) {
        throw new Error('the device could not be removed from the server');
      }
    },
  };
}
