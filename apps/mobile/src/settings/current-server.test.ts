import { expect, it } from 'vitest';
import { createCurrentServer } from './current-server.ts';

it('answers the latest server it was given', () => {
  const server = createCurrentServer('http://localhost:8080');
  server.set('https://zenith.example');
  expect(server.get()).toBe('https://zenith.example');
});
