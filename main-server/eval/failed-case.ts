/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { outcomeOf } from './normalise.ts';
import { type CaseScore } from './score.ts';
import { type TurnTrace } from './trace.ts';

// A failed case as the scorecard (eval/scorecard.ts) lists it: each turn's action, its failed checks, its steps with
// their tool calls, and the reply.

// The characters of a tool's input or result shown in a failed case's trace; the raw JSON keeps them whole.
const SHOWN_MAX = 300;

function cut(text: string): string {
  return text.length > SHOWN_MAX ? `${text.slice(0, SHOWN_MAX)}…` : text;
}

function stepsOf(trace: TurnTrace): string[] {
  return trace.steps.flatMap((step, index) => [
    `  ${index + 1}. finish ${step.finishReason ?? step.error ?? 'none'}, ${step.latencyMs} ms`,
    ...step.toolCalls.map((call) => {
      const answered = call.error ?? (call.result === undefined ? 'unfinished' : cut(JSON.stringify(call.result)));
      return `     - ${call.name} \`${cut(JSON.stringify(call.input))}\` → ${outcomeOf(call)}: \`${answered}\``;
    }),
  ]);
}

export function quoted(text: string): string {
  return text
    .split('\n')
    .map((line) => `> ${line}`)
    .join('\n');
}

export function titleOf({ run }: CaseScore): string {
  const repetition = run.repetition > 1 ? `, run ${run.repetition}` : '';
  const known = run.knownFailure === null ? '' : `, known failure: ${run.knownFailure}`;
  return `### ${run.id} (${run.category}${repetition}${known})`;
}

export function failedCase(scored: CaseScore): string {
  const lines = [titleOf(scored), ''];
  for (const { index, trace, score } of scored.turns) {
    if (trace === null || score === null) {
      lines.push(`- Turn ${index + 1}: not run, the live case stopped before it.`);
      continue;
    }
    const failure = trace.failure === null ? '' : `; failed with ${trace.failure} (HTTP ${trace.status})`;
    lines.push(
      `- Turn ${index + 1}, "${trace.user}": took ${score.action ?? 'none'}, accepted ${score.accepted.join(' or ')}${failure}`,
      ...score.checks.filter(({ passed }) => !passed).map(({ name, detail }) => `  - ${name}: ${detail}`),
      '  - Steps:',
      ...stepsOf(trace),
    );
    if (trace.reply !== null) {
      lines.push(`  - Reply (${trace.reply.textLength} characters):`, '', quoted(trace.reply.text), '');
    }
  }
  if (scored.turns.length === 0) {
    lines.push('- The case has no expectation to score.');
  }
  return lines.join('\n');
}
