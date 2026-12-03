/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// The Vitest project of set C's run, which only `pnpm eval:collection:c` starts. It reads the worker's parsers, so CI
// never includes it.
export default defineConfig({
  test: {
    name: 'eval-collection-c',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/collection/c.run.ts'],
    globals: true,
  },
  server: { fs: { strict: false } },
});
