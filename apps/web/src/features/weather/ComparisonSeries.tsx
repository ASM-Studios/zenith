import { unbrokenRuns, type TemperatureSample } from './comparison-samples.ts';
import type { ComparisonScale } from './comparison-scale.ts';
import type { AnsweredSource } from './compared-source.ts';
import { seriesColour, seriesMarker } from './series-style.ts';

const MARKER_EVERY = 6;

function markedSamples(run: readonly TemperatureSample[], slot: number): TemperatureSample[] {
  const offset = Math.min(slot % MARKER_EVERY, run.length - 1);
  return run.filter((_, index) => index % MARKER_EVERY === offset);
}

export function ComparisonSeries({ source, scale }: { source: AnsweredSource; scale: ComparisonScale }) {
  const runs = unbrokenRuns(source.samples);
  const position = ({ time, celsius }: TemperatureSample) =>
    `${scale.x(time).toFixed(1)} ${scale.y(celsius).toFixed(1)}`;
  return (
    <g data-testid={`series-${source.id}`} style={seriesColour(source.slot)}>
      <path className="comparison__line" d={runs.map((run) => `M${run.map(position).join('L')}`).join('')} />
      {runs
        .flatMap((run) => markedSamples(run, source.slot))
        .map((sample) => (
          <path
            key={sample.time}
            className="comparison__marker"
            d={seriesMarker(source.slot)}
            transform={`translate(${position(sample)})`}
          />
        ))}
    </g>
  );
}
