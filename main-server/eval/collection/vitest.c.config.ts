/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of set C's runs, which only `pnpm eval:collection:c` and `pnpm eval:collection:c-experiments` start.
// They read the worker's parsers, and the experiments call a model, so CI never includes them.
export default defineConfig({
  test: {
    name: 'eval-collection-c',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: [
      'eval/collection/c.run.ts',
      'eval/collection/c-today.run.ts',
      'eval/collection/c-experiments.run.ts',
      'eval/collection/c-lab.run.ts',
      'eval/collection/c-course.run.ts',
    ],
    testTimeout: 60 * 60 * 1000,
    globals: true,
  },
  server: { fs: { strict: false } },
});
