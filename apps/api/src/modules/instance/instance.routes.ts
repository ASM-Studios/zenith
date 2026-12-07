import { zenithApiContractVersion } from '@zenith/core';
import type { FastifyPluginAsync } from 'fastify';

export const instanceRoutes: FastifyPluginAsync = async (app) => {
  app.get('/api/instance', async () => ({ service: 'zenith', apiVersion: zenithApiContractVersion }));
};
