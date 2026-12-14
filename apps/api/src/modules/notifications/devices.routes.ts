import type { FastifyPluginAsync } from 'fastify';
import { requireSession } from '../auth/session.ts';
import { deleteDevice, listDevices, registerDevice } from './devices.repository.ts';
import { deviceBody, deviceParams } from './devices.schema.ts';

export const deviceRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireSession);

  app.route({
    method: 'GET',
    url: '/api/me/notification-devices',
    async handler(request) {
      return { devices: await listDevices(request.userId) };
    },
  });

  app.route({
    method: 'POST',
    url: '/api/me/notification-devices',
    async handler(request, reply) {
      const body = deviceBody.safeParse(request.body);
      if (!body.success) {
        return reply.status(400).send({ error: 'invalid_body', issues: body.error.issues });
      }
      return { device: await registerDevice(request.userId, body.data.token, body.data.platform) };
    },
  });

  app.route({
    method: 'DELETE',
    url: '/api/me/notification-devices/:token',
    async handler(request, reply) {
      const params = deviceParams.safeParse(request.params);
      if (!params.success || !(await deleteDevice(request.userId, params.data.token))) {
        return reply.status(404).send({ error: 'not_found' });
      }
      return reply.status(204).send();
    },
  });
};
