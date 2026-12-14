import type { FastifyPluginAsync } from 'fastify';
import { requireSession } from '../auth/session.ts';
import { createRule, deleteRule, listRules, updateRule } from './rules.repository.ts';
import { ruleBody, ruleParams } from './rules.schema.ts';

export const ruleRoutes: FastifyPluginAsync = async (app) => {
  app.addHook('preHandler', requireSession);

  app.route({
    method: 'GET',
    url: '/api/me/notification-rules',
    async handler(request) {
      return { rules: await listRules(request.userId) };
    },
  });

  app.route({
    method: 'POST',
    url: '/api/me/notification-rules',
    async handler(request, reply) {
      const body = ruleBody.safeParse(request.body);
      if (!body.success) {
        return reply.status(400).send({ error: 'invalid_body', issues: body.error.issues });
      }
      const outcome = await createRule(request.userId, body.data);
      if (outcome.status === 'unknown_location') return reply.status(404).send({ error: 'not_found' });
      if (outcome.status === 'limit_reached') return reply.status(409).send({ error: 'rule_limit_reached' });
      return reply.status(201).send({ rule: outcome.rule });
    },
  });

  app.route({
    method: 'PUT',
    url: '/api/me/notification-rules/:id',
    async handler(request, reply) {
      const params = ruleParams.safeParse(request.params);
      const body = ruleBody.safeParse(request.body);
      if (!params.success) return reply.status(404).send({ error: 'not_found' });
      if (!body.success) {
        return reply.status(400).send({ error: 'invalid_body', issues: body.error.issues });
      }
      const outcome = await updateRule(request.userId, params.data.id, body.data);
      if (outcome.status === 'not_found') return reply.status(404).send({ error: 'not_found' });
      return { rule: outcome.rule };
    },
  });

  app.route({
    method: 'DELETE',
    url: '/api/me/notification-rules/:id',
    async handler(request, reply) {
      const params = ruleParams.safeParse(request.params);
      if (!params.success || !(await deleteRule(request.userId, params.data.id))) {
        return reply.status(404).send({ error: 'not_found' });
      }
      return reply.status(204).send();
    },
  });
};
