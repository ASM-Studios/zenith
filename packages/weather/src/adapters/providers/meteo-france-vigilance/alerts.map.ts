import { compareSeverity, severityOfAwarenessLevel, type Alert, type AwarenessLevel } from '@zenith/core';
import type { VigilancePeriod } from './map.schema.ts';
import { phenomenonOf } from './phenomena.ts';

interface Range {
  domain: string;
  phenomenon: string;
  level: AwarenessLevel;
  startsAt: string;
  endsAt: string;
}

const COAST_SUFFIX = '10';

function rangesOf(period: VigilancePeriod, codes: ReadonlySet<string>): Range[] {
  return period.domains
    .filter(({ domain }) => codes.has(domain))
    .flatMap(({ domain, phenomena }) =>
      phenomena.flatMap(({ phenomenon, maxLevel, ranges }) =>
        (ranges.length > 0 ? ranges : [{ startsAt: period.startsAt, endsAt: period.endsAt, level: maxLevel }]).map(
          ({ level, startsAt, endsAt }) => ({ domain, phenomenon, level, startsAt, endsAt }),
        ),
      ),
    );
}

function continues(previous: Range, next: Range): boolean {
  return (
    previous.domain === next.domain &&
    previous.phenomenon === next.phenomenon &&
    previous.level === next.level &&
    next.startsAt <= previous.endsAt
  );
}

function merged(ranges: Range[]): Range[] {
  const ordered = ranges.toSorted(
    (left, right) =>
      left.domain.localeCompare(right.domain) ||
      left.phenomenon.localeCompare(right.phenomenon) ||
      left.startsAt.localeCompare(right.startsAt),
  );
  const result: Range[] = [];
  for (const range of ordered) {
    const previous = result.at(-1);
    if (previous && continues(previous, range)) {
      previous.endsAt = range.endsAt > previous.endsAt ? range.endsAt : previous.endsAt;
    } else {
      result.push({ ...range });
    }
  }
  return result;
}

function alertOf(range: Range): Alert | null {
  const severity = severityOfAwarenessLevel(range.level);
  if (severity === null) {
    return null;
  }
  const { type, name } = phenomenonOf(range.phenomenon);
  const colour = range.level.charAt(0).toUpperCase() + range.level.slice(1);
  return {
    id: `${range.domain}-${range.phenomenon}-${range.startsAt}`,
    type,
    severity,
    title: `${colour} vigilance: ${name}`,
    description: null,
    startsAt: range.startsAt,
    endsAt: range.endsAt,
  };
}

export function mapAlerts(periods: VigilancePeriod[], department: string, now: Date): Alert[] {
  const codes = new Set([department, `${department}${COAST_SUFFIX}`]);
  const instant = now.toISOString();
  return merged(periods.flatMap((period) => rangesOf(period, codes)))
    .filter(({ endsAt }) => endsAt > instant)
    .flatMap((range) => alertOf(range) ?? [])
    .toSorted(
      (left, right) => left.startsAt.localeCompare(right.startsAt) || compareSeverity(right.severity, left.severity),
    );
}
