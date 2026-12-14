import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyPluginAsync } from 'fastify';
import type { EvaluationSummary } from './evaluation.run.ts';

export interface InternalRoutesOptions {
  token: string;
  evaluate: () => Promise<EvaluationSummary>;
}

const digest = (value: string) => createHash('sha256').update(value).digest();

export const internalRoutes: FastifyPluginAsync<InternalRoutesOptions> = async (app, { token, evaluate }) => {
  const expected = digest(token);

  app.route({
    method: 'POST',
    url: '/internal/notifications/evaluate',
    async handler(request, reply) {
      const provided = request.headers['x-internal-token'];
      if (typeof provided !== 'string' || !timingSafeEqual(digest(provided), expected)) {
        return reply.status(401).send({ error: 'unauthorized' });
      }
      return { summary: await evaluate() };
    },
  });
};
