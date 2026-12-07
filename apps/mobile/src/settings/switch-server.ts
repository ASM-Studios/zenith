import type { InstanceCheck, RefusedCheck } from './instance-check.ts';
import { normalizeServerUrl } from './server-url.ts';

export type SwitchResult =
  | { status: 'invalid' }
  | { status: 'unchanged' }
  | { status: 'refused'; check: RefusedCheck }
  | { status: 'switched'; url: string };

type SwitchServerInput = {
  text: string;
  current: string;
  defaultUrl: string;
  check: (url: string) => Promise<InstanceCheck>;
  signOut: () => Promise<void>;
  commit: (url: string) => Promise<void>;
};

export async function switchServer({
  text,
  current,
  defaultUrl,
  check,
  signOut,
  commit,
}: SwitchServerInput): Promise<SwitchResult> {
  const url = normalizeServerUrl(text);
  if (url === null) {
    return { status: 'invalid' };
  }
  if (url === current) {
    return { status: 'unchanged' };
  }
  if (url !== defaultUrl) {
    const result = await check(url);
    if (result.status !== 'ok') {
      return { status: 'refused', check: result };
    }
  }
  await signOut().catch(() => undefined);
  await commit(url);
  return { status: 'switched', url };
}
