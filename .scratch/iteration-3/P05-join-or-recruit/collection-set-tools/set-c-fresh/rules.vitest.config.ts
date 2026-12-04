/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: fileURLToPath(new URL('../../../../../main-server', import.meta.url)),
    include: [fileURLToPath(new URL('rules.run.ts', import.meta.url))],
    globals: true,
    testTimeout: 120_000,
  },
  server: { fs: { strict: false } },
});
