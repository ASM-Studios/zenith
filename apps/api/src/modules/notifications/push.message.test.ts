import { describe, expect, it } from 'vitest';
import { indicatorMessage, kpMessage, warningMessage } from './push.message.ts';

describe('kpMessage', () => {
  it('names the Kp value in the title and the body', () => {
    const message = kpMessage(6.33);

    expect(message.title).toContain('6.33');
    expect(message.body).toContain('Kp 6.33');
  });
});

describe('indicatorMessage', () => {
  it('names the place and the score', () => {
    const message = indicatorMessage('Tromsø', 62.3);

    expect(message.title).toContain('62.3%');
    expect(message.body).toContain('Tromsø is at 62.3%');
  });
});

describe('warningMessage', () => {
  it('names the severity, the place and the alert', () => {
    expect(warningMessage('Brest', { severity: 'severe', title: 'Strong wind' })).toEqual({
      title: 'Severe weather warning',
      body: 'In force for Brest: Strong wind',
    });
  });
});
