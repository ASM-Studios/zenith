import { createSpaceWeatherJobs } from '../modules/space/space.jobs.ts';
import { spaceWeatherSource } from '../modules/space/source.ts';
import { heartbeat } from './heartbeat.ts';
import type { JobDefinition } from './job.ts';
import { createNotificationsJob, type NotificationsJobOptions } from './notifications.job.ts';

export const jobs: readonly JobDefinition[] = [heartbeat, ...createSpaceWeatherJobs(spaceWeatherSource)];

export function createJobs(notifications: Partial<NotificationsJobOptions>): readonly JobDefinition[] {
  const { apiUrl, token } = notifications;
  return apiUrl && token ? [...jobs, createNotificationsJob({ apiUrl, token })] : jobs;
}
