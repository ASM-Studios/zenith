import { normalizeServerUrl } from './server-url.ts';

export type SwitchResult = { status: 'invalid' } | { status: 'unchanged' } | { status: 'switched'; url: string };

type SwitchServerInput = {
  text: string;
  current: string;
  signOut: () => Promise<void>;
  commit: (url: string) => Promise<void>;
};

export async function switchServer({ text, current, signOut, commit }: SwitchServerInput): Promise<SwitchResult> {
  const url = normalizeServerUrl(text);
  if (url === null) {
    return { status: 'invalid' };
  }
  if (url === current) {
    return { status: 'unchanged' };
  }
  await signOut().catch(() => undefined);
  await commit(url);
  return { status: 'switched', url };
}
