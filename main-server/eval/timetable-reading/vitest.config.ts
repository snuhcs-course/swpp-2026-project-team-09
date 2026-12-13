/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// P15-52's experiment on reading timetable screenshots and P06 ticket 217's metric run, which call the real model,
// and the metric's scoring of saved answers, which does not: only `pnpm eval:timetable`, `pnpm eval:timetable-metric`
// and `pnpm eval:timetable-metric:score` start them, never `pnpm test` or CI. They need no database.
export default defineConfig({
  test: {
    name: 'timetable-reading',
    root: fileURLToPath(new URL('../..', import.meta.url)),
    include: ['eval/timetable-reading/*.experiment.ts', 'eval/timetable-reading/*.run.ts'],
    globals: true,
    testTimeout: 1_800_000,
    fileParallelism: false,
    maxWorkers: 1,
  },
});
