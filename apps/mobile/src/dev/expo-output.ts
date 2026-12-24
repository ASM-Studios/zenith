import type { Platform } from './screenshot-plan.ts';

const platformNames: Record<Platform, string> = { android: 'Android', ios: 'iOS' };

export type ExpoProgress = { state: 'starting' } | { state: 'failed' } | { state: 'opened'; appUrl: string };

export function expoProgress(output: string, platform: Platform): ExpoProgress {
  if (output.includes('Bundling failed')) {
    return { state: 'failed' };
  }
  const appUrl = /Opening (exp:\/\/[\w.:/?=&%-]+)/.exec(output)?.[1];
  const bundled = output.includes(`${platformNames[platform]} Bundled`);
  return bundled && appUrl !== undefined ? { state: 'opened', appUrl } : { state: 'starting' };
}
