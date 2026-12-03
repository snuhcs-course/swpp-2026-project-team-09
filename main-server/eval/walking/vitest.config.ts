/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of the walking draw, which only `pnpm walking:draw` starts. It reads the seed
// files and writes eval/walking/second-set.json.
export default defineConfig({
  test: {
    name: 'eval-walking-draw',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/walking/draw.run.ts'],
    globals: true,
    fileParallelism: false,
    maxWorkers: 1,
    testTimeout: 10 * 60 * 1000,
  },
  server: { fs: { strict: false } },
});
