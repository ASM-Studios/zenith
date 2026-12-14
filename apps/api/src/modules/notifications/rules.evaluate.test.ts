import { describe, expect, it } from 'vitest';
import { kpRuleFires } from './rules.evaluate.ts';

describe('kpRuleFires', () => {
  it('fires when the Kp reaches the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 5 })).toBe(true);
  });

  it('fires when the Kp is above the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 6.33 })).toBe(true);
  });

  it('stays silent when the Kp is below the threshold', () => {
    expect(kpRuleFires({ threshold: 5 }, { kp: 4.67 })).toBe(false);
  });

  it('stays silent when the rule has no threshold', () => {
    expect(kpRuleFires({ threshold: null }, { kp: 9 })).toBe(false);
  });
});
