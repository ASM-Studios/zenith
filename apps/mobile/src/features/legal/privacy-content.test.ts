import { describe, expect, it } from 'vitest';
import { privacySections } from './privacy-content.ts';

const everything = privacySections()
  .flatMap((section) => section.paragraphs)
  .join(' ');

describe('privacySections', () => {
  it('says the position is sent to the server and what the device keeps', () => {
    expect(everything).toContain('sent to the server to compute forecasts');
    expect(everything).toContain('session token');
    expect(everything).toContain('You choose the server');
  });

  it('names sending the alerts among the purposes, since push tokens are stored', () => {
    expect(everything).toContain('send the alerts you set up');
  });

  it('points to the web app for export and deletion, which the mobile app does not offer', () => {
    expect(everything).toContain('done in the web app of your server');
    expect(everything).not.toContain('from your settings');
  });
});
