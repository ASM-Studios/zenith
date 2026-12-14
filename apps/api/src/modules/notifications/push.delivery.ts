import type { ExpoClient } from './expo.client.ts';
import { deleteDevice, listDevices } from './devices.repository.ts';
import type { PushContent } from './push.message.ts';
import { claimRule, releaseClaim } from './rules.claim.ts';

export type DeliveryOutcome = 'sent' | 'cooldown' | 'no_device' | 'failed';

export interface DeliveryTarget {
  id: string;
  userId: string;
}

export async function deliverRule(
  rule: DeliveryTarget,
  content: PushContent,
  expo: ExpoClient,
): Promise<DeliveryOutcome> {
  const claim = await claimRule(rule.id);
  if (!claim) {
    return 'cooldown';
  }
  const tickets = await sendToDevices(rule, content, expo).catch(async (error: unknown) => {
    await releaseClaim(claim);
    throw error;
  });
  if (!tickets) {
    await releaseClaim(claim);
    return 'no_device';
  }
  await Promise.all(
    tickets.filter((ticket) => ticket.deviceNotRegistered).map((ticket) => deleteDevice(rule.userId, ticket.token)),
  );
  if (tickets.every((ticket) => !ticket.ok)) {
    await releaseClaim(claim);
    return 'failed';
  }
  return 'sent';
}

async function sendToDevices(rule: DeliveryTarget, content: PushContent, expo: ExpoClient) {
  const devices = await listDevices(rule.userId);
  if (devices.length === 0) {
    return undefined;
  }
  return expo.send(devices.map((device) => ({ to: device.expoPushToken, title: content.title, body: content.body })));
}
