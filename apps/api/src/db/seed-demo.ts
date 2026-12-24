import { safeError } from '../lib/safe-error.ts';
import { demoAccount } from '../modules/demo/demo.data.ts';
import { seedDemo } from '../modules/demo/demo.seed.ts';
import { client } from './index.ts';

try {
  const outcome = await seedDemo(process.env);
  console.log(
    outcome === 'created'
      ? `Demo account created: ${demoAccount.email}`
      : `An account already uses ${demoAccount.email}, left untouched`,
  );
} catch (error) {
  console.error('Demo account not created', safeError(error));
  process.exitCode = 1;
} finally {
  await client.end();
}
