import { starRadius, svgCoordinates } from '@zenith/core';
import type { SkyMapLine, SkyMapStar } from '@zenith/core';

export const linesPath = (lines: readonly SkyMapLine[]): string =>
  lines
    .map((line) => {
      const from = svgCoordinates(line.from);
      const to = svgCoordinates(line.to);
      return `M${from.x} ${from.y}L${to.x} ${to.y}`;
    })
    .join('');

export const starsPath = (stars: readonly SkyMapStar[]): string =>
  stars
    .map((star) => {
      const { x, y } = svgCoordinates(star);
      const radius = starRadius(star.magnitude).toFixed(1);
      const diameter = (2 * Number(radius)).toFixed(1);
      return `M${x} ${y}m-${radius} 0a${radius} ${radius} 0 1 0 ${diameter} 0a${radius} ${radius} 0 1 0 -${diameter} 0`;
    })
    .join('');
