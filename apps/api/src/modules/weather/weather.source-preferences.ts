import type { FastifyRequest } from 'fastify';
import { findSession } from '../auth/session.ts';
import { getSourcePreferences } from '../preferences/preferences.repository.ts';

export type SourcePreferencesLookup = (request: FastifyRequest) => Promise<Record<string, string>>;

export const sessionSourcePreferences: SourcePreferencesLookup = async (request) => {
  const session = await findSession(request);
  return session ? getSourcePreferences(session.user.id) : {};
};
