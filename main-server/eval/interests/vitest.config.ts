/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of the interest-fit run, which only `pnpm eval:interests` starts. It reads the worker's parsers and
// calls a model, so CI never includes it.
export default defineConfig({
  test: {
    name: 'eval-interests',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/interests/interests.run.ts'],
    testTimeout: 60 * 60 * 1000,
    globals: true,
  },
  server: { fs: { strict: false } },
});
