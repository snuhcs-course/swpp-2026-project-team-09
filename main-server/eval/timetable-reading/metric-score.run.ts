/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { mkdirSync } from 'node:fs';
import { groupBy } from './metric.ts';
import { resultsMarkdown } from './metric-report.ts';
import {
  codeVersion,
  fromMainServer,
  koreaDate,
  picturesOf,
  onePromptVersion,
  promptVersion,
  RESULTS,
  type Saved,
  scoredRun,
  writeFormatted,
} from './metric-run.ts';

// P06 ticket 217: scores a run's saved answers (answers/<RUN>/) again on the frozen test set, without calling the
// model, and writes results/<date>-<commit>-rescore-<RUN>.md.
//
//   RUN=test-2026-12-t1 pnpm eval:timetable-metric:score

function counted(values: readonly (string | undefined)[]): string {
  const counts = groupBy(values, (value) => value ?? 'not saved');
  return [...counts].map(([value, list]) => `${value} ×${list.length}`).join(', ');
}

function savedSetup(saved: readonly Saved[]): string[] {
  const sum = (field: 'inputTokens' | 'outputTokens' | 'calls'): number =>
    saved.reduce((total, one) => total + (one[field] ?? 0), 0);
  return [
    `- Model as saved: ${counted(saved.map((one) => one.modelIds?.join('+') ?? one.model))}.`,
    `- Mode and options as saved: ${counted(saved.map((one) => `${one.mode ?? '?'} ${JSON.stringify(one.options ?? {})}`))}.`,
    `- System prompts sent, by hash: ${counted(saved.flatMap((one) => one.systemPrompts ?? [undefined]))}.`,
    `- Saved usage: ${sum('calls')} calls, ${sum('inputTokens')} input and ${sum('outputTokens')} output tokens.`,
  ];
}

it('scores the saved answers of a run again', async () => {
  const run = process.env.RUN;
  expect(run, 'RUN names the folder under answers/').toBeDefined();
  if (run === undefined) {
    return;
  }
  const { commit, changed } = codeVersion();
  const prompt = promptVersion();
  const { scores, saved } = await scoredRun(run);
  const date = koreaDate();
  const markdown = resultsMarkdown({
    heading: `Saved answers of ${run}, scored again`,
    preface: [
      `**A scoring of saved answers, not a metric run.** The answers in \`answers/${run}/\` were scored again on ${date} with the scorer and the server's checks at commit \`${commit.slice(0, 8)}\`${changed ? ' with uncommitted changes' : ''}; no model was called. They are the metric only if the run that saved them was the metric run of P06 ticket 217.`,
    ],
    setup: [
      ...savedSetup(saved),
      `- The prompt version the readings saved: ${onePromptVersion(saved) ?? 'not saved'}.`,
      `- The prompt version of the code now (not necessarily the run's): \`${prompt.hash}\` over ${prompt.names.join(', ')}.`,
      "- Served as the route serves it: `checkedReading` with `placed` and the grid's sides; where a run saved no sides, the grid is found again from the picture by the code now.",
      `- Command: \`RUN=${run} pnpm eval:timetable-metric:score\` in \`main-server/\`.`,
    ],
    scores,
    pictures: picturesOf(),
  });
  mkdirSync(RESULTS, { recursive: true });
  const file = new URL(`${date}-${commit.slice(0, 8)}-rescore-${run}.md`, RESULTS);
  await writeFormatted(file, markdown);
  process.stdout.write(`Wrote ${fromMainServer(file)}\n`);
});
