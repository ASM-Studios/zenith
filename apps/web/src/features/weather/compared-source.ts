import type { HourlyForecast } from '@zenith/core';
import { samplesFrom, type TemperatureSample } from './comparison-samples.ts';
import type { ReadingState } from './reading-state.ts';
import type { SourceChoice } from './SourceSelector.tsx';

export interface ComparedSource extends SourceChoice {
  slot: number;
  state: ReadingState<TemperatureSample[]>;
}

export interface AnsweredSource extends SourceChoice {
  slot: number;
  samples: TemperatureSample[];
}

function samplesState(state: ReadingState<HourlyForecast[]>, now: Date): ReadingState<TemperatureSample[]> {
  if (state.kind !== 'ready') {
    return state;
  }
  const data = samplesFrom(state.data, now);
  return data.length === 0 ? { kind: 'unavailable' } : { ...state, data };
}

export function comparedSources(
  choices: readonly SourceChoice[],
  stateOf: (id: string) => ReadingState<HourlyForecast[]>,
  now: Date,
): ComparedSource[] {
  return choices.map(({ id, name }, slot) => ({ id, name, slot, state: samplesState(stateOf(id), now) }));
}

export function answeredSources(sources: readonly ComparedSource[]): AnsweredSource[] {
  return sources.flatMap(({ id, name, slot, state }) =>
    state.kind === 'ready' ? [{ id, name, slot, samples: state.data }] : [],
  );
}
