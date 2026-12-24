import { REDIS_NAMESPACE } from '../lib/redis-namespace.ts';

export const QUEUE_NAME = 'jobs';

export function queueOptions(redisUrl: string, namespace = REDIS_NAMESPACE) {
  return { connection: { url: redisUrl }, prefix: `${namespace}bull` };
}

export function workerOptions(redisUrl: string, namespace = REDIS_NAMESPACE) {
  return {
    ...queueOptions(redisUrl, namespace),
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 1000 },
  };
}
