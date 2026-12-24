export const REDIS_NAMESPACE = 'zenith:';
export const DEMO_REDIS_NAMESPACE = 'zenith:demo:';

export function redisNamespace({ offline }: { offline: boolean }): string {
  return offline ? DEMO_REDIS_NAMESPACE : REDIS_NAMESPACE;
}
