export type MaestroRun = {
  serial: string;
  flowsDir: string;
  resultsDir: string;
  appUrl: string;
  serverUrl: string;
};

export const maestroEnv = {
  MAESTRO_CLI_NO_ANALYTICS: '1',
  MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: 'true',
  MAESTRO_DISABLE_UPDATE_CHECK: 'true',
  MAESTRO_DRIVER_STARTUP_TIMEOUT: '120000',
};

export function maestroArgs({ serial, flowsDir, resultsDir, appUrl, serverUrl }: MaestroRun): string[] {
  return [
    `--device=${serial}`,
    'test',
    '--no-ansi',
    '--format=JUNIT',
    `--output=${resultsDir}/report.xml`,
    `--test-output-dir=${resultsDir}`,
    `--debug-output=${resultsDir}`,
    '--flatten-debug-output',
    '-e',
    `APP_URL=${appUrl}`,
    '-e',
    `SERVER_URL=${serverUrl}`,
    flowsDir,
  ];
}
