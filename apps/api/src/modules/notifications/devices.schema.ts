import { z } from 'zod';

const expoPushToken = z.string().regex(/^(Expo|Exponent)PushToken\[[^\]]+\]$/);

export const deviceBody = z.object({
  token: expoPushToken,
  platform: z.enum(['ios', 'android']),
});

export const deviceParams = z.object({ token: expoPushToken });
