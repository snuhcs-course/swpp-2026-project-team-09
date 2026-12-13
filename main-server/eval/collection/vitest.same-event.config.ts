/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of the same-event methods' comparison, which only `pnpm eval:collection:same-event` starts: it may
// call a model and reads the worker's parsers, so CI never includes it.
export default defineConfig({
  test: {
    name: 'eval-collection-same-event',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/collection/same-event-methods.run.ts'],
    testTimeout: 60 * 60 * 1000,
    globals: true,
  },
  server: { fs: { strict: false } },
});
