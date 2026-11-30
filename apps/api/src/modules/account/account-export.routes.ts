import type { FastifyPluginAsync } from 'fastify';
import { requireSession } from '../auth/session.ts';
import { exportAccount } from './account-export.repository.ts';

export const accountExportRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireSession);

  app.route({
    method: 'GET',
    url: '/api/me/export',
    async handler(request, reply) {
      return reply
        .header('content-disposition', 'attachment; filename="zenith-account.json"')
        .header('cache-control', 'no-store')
        .send(await exportAccount(request.userId, new Date()));
    },
  });
};
