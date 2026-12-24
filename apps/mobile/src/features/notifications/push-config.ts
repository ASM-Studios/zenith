type EasConfig = { projectId?: unknown };

type BuildConfig = {
  expoConfig?: { extra?: { eas?: EasConfig } } | null;
  easConfig?: EasConfig | null;
};

export function pushProjectId({ expoConfig, easConfig }: BuildConfig): string | null {
  const projectId = expoConfig?.extra?.eas?.projectId ?? easConfig?.projectId;
  return typeof projectId === 'string' && projectId.trim() !== '' ? projectId.trim() : null;
}
