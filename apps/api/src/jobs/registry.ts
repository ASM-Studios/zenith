import { createSpaceWeatherJobs } from '../modules/space/space.jobs.ts';
import { spaceWeatherSource } from '../modules/space/source.ts';
import { heartbeat } from './heartbeat.ts';
import type { JobDefinition } from './job.ts';

export const jobs: readonly JobDefinition[] = [heartbeat, ...createSpaceWeatherJobs(spaceWeatherSource)];
