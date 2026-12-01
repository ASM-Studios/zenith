import { fromNodeHeaders } from 'better-auth/node';
import type { FastifyPluginAsync } from 'fastify';
import { auth } from '../../lib/auth.ts';

// Forwards /api/auth/* to Better Auth, which speaks the Fetch API (Request/Response).
export const authRoutes: FastifyPluginAsync = async (app) => {
  app.route({
    method: ['GET', 'POST'],
    url: '/api/auth/*',
    async handler(request, reply) {
      const base = `http://${request.headers.host}`;
      if (!URL.canParse(request.url, base)) {
        return reply.status(400).send({ error: 'invalid_host' });
      }
      const url = new URL(request.url, base);
      const response = await auth.handler(
        new Request(url, {
          method: request.method,
          headers: fromNodeHeaders(request.headers),
          ...(request.body ? { body: JSON.stringify(request.body) } : {}),
        }),
      );

      reply.status(response.status);
      for (const [key, value] of response.headers) {
        reply.header(key, value);
      }
      return reply.send(response.body ? await response.text() : null);
    },
  });
};
