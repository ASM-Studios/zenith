export interface AxeViolation {
  id: string;
  helpUrl: string;
  nodes: { target: unknown[]; failureSummary?: string }[];
}

export function describeViolations(violations: AxeViolation[]): string[] {
  return violations.flatMap((violation) =>
    violation.nodes.map((node) =>
      [`${violation.id} on ${node.target.join(' ')}`, node.failureSummary ?? '', violation.helpUrl].join('\n'),
    ),
  );
}
