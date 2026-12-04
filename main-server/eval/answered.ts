/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { outcomeOf, roleOf } from './normalise.ts';
import { type ToolCallTrace } from './trace.ts';

// Whether a turn's words answer though no lookup found anything (eval/score.ts, actionOf): proposeQuest answering
// that the 파티 is made already told the model what is true, as a lookup's data does; and a turn whose every call was
// a resolver that found what was asked, such as findLibrarySpace for a room's hours or resolveGlobalEvent for an
// event's place, answers in its words.
export function foundAlone(calls: readonly ToolCallTrace[]): boolean {
  const made = calls.some((call) => roleOf(call.name) === 'proposer' && outcomeOf(call) === 'made');
  const resolved =
    calls.length > 0 &&
    calls.every((call) => roleOf(call.name) === 'resolver' && ['found', 'one'].includes(outcomeOf(call)));
  return made || resolved;
}
