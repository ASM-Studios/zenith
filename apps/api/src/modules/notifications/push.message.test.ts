import { describe, expect, it } from 'vitest';
import { kpMessage } from './push.message.ts';

describe('kpMessage', () => {
  it('names the Kp value in the title and the body', () => {
    const message = kpMessage(6.33);

    expect(message.title).toContain('6.33');
    expect(message.body).toContain('Kp 6.33');
  });
});
