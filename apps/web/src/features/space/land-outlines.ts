import { mesh } from 'topojson-client';
import type { Objects, Topology } from 'topojson-specification';
import land110m from 'world-atlas/land-110m.json' with { type: 'json' };
import { z } from 'zod';
import { lonLatToPoint } from './geo-uv.ts';
import { pushPolylineSegments } from './polyline-segments.ts';

const TopologySchema = z.custom<Topology<Objects>>(
  (value) => typeof value === 'object' && value !== null && 'type' in value && value.type === 'Topology',
);

const naturalEarthLand = TopologySchema.parse(land110m);

export function landOutlineSegments(radius: number, topology: Topology<Objects> = naturalEarthLand): Float32Array {
  const land = topology.objects.land;
  if (land === undefined) return new Float32Array(0);
  const positions: number[] = [];
  for (const line of mesh(topology, land).coordinates) {
    pushPolylineSegments(
      positions,
      line.map(([longitude = 0, latitude = 0]) => lonLatToPoint(longitude, latitude, radius)),
    );
  }
  return new Float32Array(positions);
}
