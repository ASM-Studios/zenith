import { zenithApiContractVersion, type LegalIdentity } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';

export const instanceRoutes: FastifyPluginAsync<{ legal: LegalIdentity }> = async (app, { legal }) => {
  app.get('/api/instance', async () => ({ service: 'zenith', apiVersion: zenithApiContractVersion, legal }));
};
