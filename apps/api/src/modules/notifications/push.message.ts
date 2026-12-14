export interface PushContent {
  title: string;
  body: string;
}

export function kpMessage(kp: number): PushContent {
  return {
    title: `Kp index at ${kp}`,
    body: `Geomagnetic activity reached Kp ${kp}. The aurora may be visible tonight.`,
  };
}
