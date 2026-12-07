import { zenithApiContractVersion } from '@zenith/core';
import { afterAll, describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/build-test-app.ts';

const app = buildTestApp();

afterAll(() => app.close());

describe('GET /api/instance', () => {
  it('answers the service name and the API contract version, so a client can tell a compatible Zenith server', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/instance' });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ service: 'zenith', apiVersion: zenithApiContractVersion });
  });
});
