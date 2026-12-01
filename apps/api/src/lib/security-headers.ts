import type { FastifyReply, FastifyRequest } from 'fastify';

export const securityHeaders = {
  'strict-transport-security': 'max-age=31536000; includeSubDomains',
  'content-security-policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'x-frame-options': 'DENY',
} as const;

export async function setSecurityHeaders(_request: FastifyRequest, reply: FastifyReply) {
  reply.headers(securityHeaders);
}
