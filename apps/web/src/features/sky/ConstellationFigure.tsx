import type { SkyMapLine, SkyPoint } from '@zenith/core';
import { toSvgPoint } from './sky-map-scale.ts';

type Props = {
  constellation: string;
  lines: readonly SkyMapLine[];
  highlighted: boolean;
  hovered: boolean;
  dimmed: boolean;
  onHover: (constellation: string | null) => void;
  onSelect: (constellation: string) => void;
};

const coordinates = (point: SkyPoint): { x: string; y: string } => {
  const { x, y } = toSvgPoint(point);
  return { x: x.toFixed(1), y: y.toFixed(1) };
};

const lineKey = (line: SkyMapLine): string =>
  `${line.constellation} ${line.from.x} ${line.from.y} ${line.to.x} ${line.to.y}`;

const figureClassName = (highlighted: boolean, hovered: boolean, dimmed: boolean): string =>
  [
    'sky-map__figure',
    highlighted ? 'sky-map__figure--highlighted' : null,
    hovered ? 'sky-map__figure--hovered' : null,
    dimmed ? 'sky-map__figure--dimmed' : null,
  ]
    .filter((name) => name !== null)
    .join(' ');

export function ConstellationFigure({ constellation, lines, highlighted, hovered, dimmed, onHover, onSelect }: Props) {
  const segments = lines.map((line) => ({
    key: lineKey(line),
    from: coordinates(line.from),
    to: coordinates(line.to),
  }));
  return (
    <g
      className={figureClassName(highlighted, hovered, dimmed)}
      data-constellation={constellation}
      onPointerEnter={() => onHover(constellation)}
      onPointerLeave={() => onHover(null)}
      onClick={() => onSelect(constellation)}
    >
      {segments.map(({ key, from, to }) => (
        <line key={key} className="sky-map__line" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      ))}
      {segments.map(({ key, from, to }) => (
        <line key={`hit ${key}`} className="sky-map__hit" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      ))}
    </g>
  );
}
