import type { SpaceWeatherProvider } from '@zenith/core';
import { createSpaceWeatherJobs } from '../modules/space/space.jobs.ts';
import { heartbeat } from './heartbeat.ts';
import type { JobDefinition } from './job.ts';
import { createNotificationsJob, type NotificationsJobOptions } from './notifications.job.ts';

export interface JobsOptions extends Partial<NotificationsJobOptions> {
  spaceWeatherSource: SpaceWeatherProvider;
}

export function createJobs({ spaceWeatherSource, apiUrl, token }: JobsOptions): readonly JobDefinition[] {
  const jobs = [heartbeat, ...createSpaceWeatherJobs(spaceWeatherSource)];
  return apiUrl && token ? [...jobs, createNotificationsJob({ apiUrl, token })] : jobs;
}
