import { z } from 'zod';

const colorSet = z.record(z.string(), z.string().regex(/^#[0-9a-f]{6}$/));
const scale = z.record(z.string(), z.number());

const tokensSchema = z
  .object({
    spacing: scale,
    radius: scale,
    colors: z.object({ light: colorSet, dark: colorSet }),
  })
  .refine(
    ({ colors }) => Object.keys(colors.light).join() === Object.keys(colors.dark).join(),
    'light and dark must define the same colors in the same order',
  );

export type DesignTokens = z.infer<typeof tokensSchema>;

export function parseTokens(input: unknown): DesignTokens {
  return tokensSchema.parse(input);
}
