/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    root: fileURLToPath(new URL('../../../../../main-server', import.meta.url)),
    include: [fileURLToPath(new URL('missed.run.ts', import.meta.url))],
    globals: true,
  },
  server: { fs: { strict: false } },
});
