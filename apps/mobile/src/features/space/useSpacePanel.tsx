import { useMemo } from 'react';
import { api } from '../../api/api.ts';
import type { ReadingState } from './reading-state.ts';
import type { PanelContent } from './space-content.ts';
import type { SpacePanelSpec } from './space-feeds.ts';
import { useSettledReading } from './useSettledReading.tsx';

export function useSpacePanel(spec: SpacePanelSpec): ReadingState<PanelContent> {
  const load = useMemo(() => () => spec.load(api), [spec]);
  return useSettledReading(load);
}
