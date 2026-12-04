/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// The Iteration 5 suite's CLIs run in plain Node, whose type stripping loads every import that is not `import type`:
// one that reaches a module with `.js` paths or TypeScript-only syntax fails there, though Vitest and tsc pass it. Each
// CLI is started with no arguments and must get as far as its usage line.

const ROOT = fileURLToPath(new URL('..', import.meta.url));

const CLIS = [
  ['eval/i5/report-cli.ts', 'Name the runs of the suite'],
  ['eval/i5/sheets-cli.ts', 'node eval/i5/sheets-cli.ts truth | answers'],
  ['eval/i5/unerred-cli.ts', 'node eval/i5/unerred-cli.ts <run.json>'],
] as const;

describe('The Iteration 5 CLIs, started in plain Node', () => {
  it.each(CLIS)('%s loads its modules and prints its usage', (cli, usage) => {
    const result = spawnSync(process.execPath, [cli], { cwd: ROOT, encoding: 'utf8' });
    expect(result.stderr).not.toContain('ERR_MODULE_NOT_FOUND');
    expect(result.stderr).not.toContain('ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX');
    expect(result.stderr).toContain(usage);
    expect(result.status).toBe(1);
  });
});
