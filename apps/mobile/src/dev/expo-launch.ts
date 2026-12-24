export type ExpoLaunch = { state: 'starting' } | { state: 'failed' } | { state: 'opened'; appUrl: string };

export function readExpoLaunch(output: string): ExpoLaunch {
  if (output.includes('Bundling failed')) {
    return { state: 'failed' };
  }
  const appUrl = /Opening (exp:\/\/\S+)/.exec(output)?.[1];
  return appUrl !== undefined && output.includes('Android Bundled')
    ? { state: 'opened', appUrl }
    : { state: 'starting' };
}
