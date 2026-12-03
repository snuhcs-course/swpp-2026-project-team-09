/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of the shuttle arrival score, which only `pnpm eval:shuttle-arrival` starts. It reads logged days
// and calls nothing.
export default defineConfig({
  test: {
    name: 'eval-shuttle-arrival',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/shuttle-arrival/score.run.ts'],
    globals: true,
    fileParallelism: false,
    maxWorkers: 1,
    testTimeout: 10 * 60 * 1000,
  },
  server: { fs: { strict: false } },
});
