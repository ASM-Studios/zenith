import { useEffect, useState } from 'react';
import { api } from '../../api/api.ts';
import { settle, type ReadingState } from './reading-state.ts';
import type { PanelContent } from './space-content.ts';
import type { SpacePanelSpec } from './space-feeds.ts';

export function useSpacePanel(spec: SpacePanelSpec): ReadingState<PanelContent> {
  const [state, setState] = useState<ReadingState<PanelContent>>({ kind: 'loading' });

  useEffect(() => {
    let current = true;
    void settle(() => spec.load(api)).then((next) => {
      if (current) {
        setState(next);
      }
    });
    return () => {
      current = false;
    };
  }, [spec]);

  return state;
}
