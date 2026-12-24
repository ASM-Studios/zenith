import { auth } from '../../lib/auth.ts';
import { demoEnv, parseEnv, type Env } from '../../lib/env.ts';
import { postLocationsBody } from '../favorites/locations.schema.ts';
import { saveLocations } from '../favorites/locations.service.ts';
import { createRule } from '../notifications/rules.repository.ts';
import { ruleBody } from '../notifications/rules.schema.ts';
import { saveSourcePreferences } from '../preferences/preferences.repository.ts';
import { putPreferencesBody } from '../preferences/preferences.schema.ts';
import { demoAccount, demoLocations, demoRules, demoSourcePreferences } from './demo.data.ts';

async function seedSampleData(userId: string) {
  const { locations } = postLocationsBody.parse({ locations: demoLocations });
  const saved = await saveLocations(userId, locations);
  const { sourcePreferences } = putPreferencesBody.parse({ sourcePreferences: demoSourcePreferences });
  await saveSourcePreferences(userId, sourcePreferences);
  const rules = demoRules.map(({ locationName, ...rule }) =>
    ruleBody.parse({ ...rule, locationId: saved.find(({ name }) => name === locationName)?.id }),
  );
  const outcomes = await Promise.all(rules.map((rule) => createRule(userId, rule)));
  const refused = outcomes.find(({ status }) => status !== 'created');
  if (refused) throw new Error(`demo notification rule refused: ${refused.status}`);
}

export async function seedDemo(env: Env): Promise<'created' | 'exists'> {
  const { DEMO_PASSWORD } = parseEnv(demoEnv, env);
  const { internalAdapter, password } = await auth.$context;
  if (await internalAdapter.findUserByEmail(demoAccount.email)) return 'exists';

  const passwordHash = await password.hash(DEMO_PASSWORD);
  const { id } = await internalAdapter.createUser(
    { ...demoAccount, emailVerified: true },
    { method: 'email-password' },
  );
  try {
    await internalAdapter.linkAccount({ userId: id, accountId: id, providerId: 'credential', password: passwordHash });
    await seedSampleData(id);
  } catch (error) {
    await internalAdapter.deleteUser(id);
    throw error;
  }
  return 'created';
}
