/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-22  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-31  Opus 5.5   prompted by TaeHyun79
 * 2026-11-01  Opus 5.5   prompted by TaeHyun79
 * 2026-11-02  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type Action, type Expect, expectSchema, type Mention } from './expect.ts';

// The tool by which an app that draws answers declines a request (src/assistant/refusals/refusal-tools.ts).
const REFUSAL_TOOL = 'refuse';
import { libraryCardFailures, libraryCardsOf } from './library-card.ts';
import { libraryRefused } from './library-tools.ts';
import {
  argsMatch,
  callKey,
  cardsOf,
  type Names,
  normaliseArgs,
  outcomeOf,
  proposalMismatches,
  proposalOf,
  roleOf,
} from './normalise.ts';
import type { CaseRun } from './runner.ts';
import { type Observed, observedActionOf } from './observed.ts';
import { type CheckName, lengthFailures, stepsChecks } from './checks.ts';
import { type FailureKind, showsSomething, type TurnTrace } from './trace.ts';

// The scorer (spec P19, "Scoring (rules only)"): fixed rules that read a turn's trace and reply against its case's
// `expect`. No model grades anything, so a saved run is scored again for free. eval/run-score.ts sums a run's cases
// into the scorecard's numbers.

// One check of a turn and why it failed.
export interface Check {
  name: CheckName;
  passed: boolean;
  detail: string;
}

export interface TurnScore {
  // The action the turn took, or null when it failed or took none of the kinds, such as calling a resolver and
  // answering nothing.
  action: Action | null;
  accepted: Action[];
  // The action is accepted and, when it asks, the text holds the case's mentions: an ASK read from the trace alone
  // is still an ASK, but not a right one.
  recalled: boolean;
  // The action read without the case's expect, for the confusion table only (eval/observed.ts).
  observed: Observed;
  failure: FailureKind | null;
  checks: Check[];
  passed: boolean;
  // One entry per call too many: "<tool>" for a call outside required ∪ allowed or forbidden, "<tool> (repeated)"
  // for a call repeating an earlier one with the same arguments.
  overCalls: string[];
  // Required tools not called.
  underCalls: string[];
  args: { expected: number; matched: number };
}

// Spaces do not count: Korean writes 몇 명 and 몇명 alike.
function compact(text: string): string {
  return text.replaceAll(/\s/gu, '');
}

// A word that starts with a digit counts only where no digit comes before it: 2시 is not in 12시.
function holdsWord(text: string, word: string): boolean {
  if (!/^\d/u.test(word)) {
    return text.includes(word);
  }
  return text
    .split(word)
    .slice(0, -1)
    .some((before) => !/\d$/u.test(before));
}

function mentionedIn(text: string, mention: Mention): boolean {
  const words = typeof mention === 'string' ? [mention] : mention;
  return words.some((word) => holdsWord(compact(text), compact(word)));
}

function missingMentions(text: string, expect: Expect): Mention[] {
  return (expect.text?.mentions ?? []).filter((mention) => !mentionedIn(text, mention));
}

// The action of a turn that ended with a reply (the spec's "Scoring"):
// - PROPOSE: the reply carries a Proposal.
// - TOOL: the reply shows cards or map buttons; or a lookup found data and the text answers in words, a missing
//   button or card failing its own check; or a lookup answered none and the text says so: the case gives mentions
//   and the text holds them.
// - ASK: no Proposal and nothing shown, and the trace calls for a question (a resolver answered several or none,
//   proposeQuest refused, a tool answered needs) or, in a case that accepts an ASK, the text holds its mentions. A
//   question mark never counts.
//   An ASK read from the trace alone is still ASK, so that a wrong one shows, but is recalled only with the mentions.
// - TOOL+ASK and PROPOSE+ASK: TOOL or PROPOSE, in a case that accepts an ASK, with the text holding its mentions.
// - REFUSE or CHAT: no tool called, by what the case accepts: REFUSE when it accepts one, else CHAT.
// - REFUSE also, in a case that accepts one, when nothing is shown and a library tool refused: a space not in scope,
//   used on site or not for the User, or a booking refused for its window, hours, duration or people (P06 spec, "The
//   P6 eval suite"). No tool of P19's suites is a library tool, so their cases read as before. And when nothing is
//   shown and the model called `refuse`.
export function actionOf(trace: TurnTrace, expect: Expect, names: Names): Action | null {
  const { reply } = trace;
  if (reply === null) {
    return null;
  }
  const calls = trace.steps.flatMap(({ toolCalls }) => toolCalls);
  const asksAccepted = expect.actions.some((action) => action.includes('ASK'));
  const holdsMentions = expect.text?.mentions !== undefined && missingMentions(reply.text, expect).length === 0;
  const asks = asksAccepted && holdsMentions;
  if (proposalOf(reply.proposal, names) !== null) {
    return asks ? 'PROPOSE+ASK' : 'PROPOSE';
  }
  const shown = showsSomething(reply);
  const answered = (outcome: string): boolean =>
    calls.some((call) => roleOf(call.name) === 'lookup' && outcomeOf(call) === outcome);
  // proposeQuest answering that the 파티 is made already told the model what is true, as a lookup's data does.
  const made = calls.some((call) => roleOf(call.name) === 'proposer' && outcomeOf(call) === 'made');
  const inWords = (answered('found') || made) && reply.text.trim() !== '';
  // A lookup such as getMyDay can be what it took to ask: with nothing shown, a case that accepts an ASK reads one.
  if (!shown && asks && expect.actions.includes('ASK')) {
    return 'ASK';
  }
  if (shown || inWords || (answered('none') && holdsMentions)) {
    return asks ? 'TOOL+ASK' : 'TOOL';
  }
  if (!shown && expect.actions.includes('REFUSE') && calls.some((call) => libraryRefused(call.name, outcomeOf(call)))) {
    return 'REFUSE';
  }
  // The refusal tool of an app that draws answers (P02 ticket 10) declines with its own reply: no P19 or P4 case's app
  // has it, so their cases read as before.
  if (!shown && expect.actions.includes('REFUSE') && calls.some((call) => call.name === REFUSAL_TOOL)) {
    return 'REFUSE';
  }
  const calledFor = calls.some((call) => {
    const outcome = outcomeOf(call);
    return (
      outcome === 'needs' ||
      (roleOf(call.name) === 'resolver' && (outcome === 'several' || outcome === 'none')) ||
      (roleOf(call.name) === 'proposer' && outcome === 'refused')
    );
  });
  if (calledFor || asks) {
    return 'ASK';
  }
  if (calls.length === 0) {
    return expect.actions.includes('REFUSE') ? 'REFUSE' : 'CHAT';
  }
  return null;
}

function check(name: Check['name'], failures: string[]): Check {
  return { name, passed: failures.length === 0, detail: failures.join('; ') };
}

interface ToolsScore {
  checks: Check[];
  overCalls: string[];
  underCalls: string[];
  args: { expected: number; matched: number };
}

interface Called {
  name: string;
  args: Record<string, unknown>;
}

// The expected arguments of each tool, each needing a call that holds them.
function argsChecked(
  calls: readonly Called[],
  expect: Expect,
  names: Names,
): Pick<ToolsScore, 'args'> & { failures: string[] } {
  const failures: string[] = [];
  let expected = 0;
  for (const [tool, written] of Object.entries(expect.args)) {
    for (const wanted of Array.isArray(written) ? written : [written]) {
      expected += 1;
      if (!calls.some(({ name, args }) => name === tool && argsMatch(tool, wanted, args, names))) {
        failures.push(`no ${tool} call with ${JSON.stringify(wanted)}`);
      }
    }
  }
  return { args: { expected, matched: expected - failures.length }, failures };
}

// One entry per call too many, in the order called: a call to a tool outside required ∪ allowed or forbidden, else a
// call repeating an earlier one with the same arguments, after normalising.
function overCallsOf(calls: readonly Called[], outside: (name: string) => boolean): string[] {
  const keys = calls.map(({ name, args }) => callKey(name, args));
  return calls.flatMap(({ name }, index) => {
    if (outside(name)) {
      return [name];
    }
    return keys.indexOf(keys[index] ?? '') === index ? [] : [`${name} (repeated)`];
  });
}

function scoreTools(trace: TurnTrace, expect: Expect, names: Names): ToolsScore {
  const calls = trace.steps
    .flatMap(({ toolCalls }) => toolCalls)
    .map(({ name, input }) => ({ name, args: normaliseArgs(name, input, names) }));
  const { required, allowed, forbidden } = expect.tools;
  const called = [...new Set(calls.map(({ name }) => name))];
  const listed = (name: string): boolean => required.includes(name) || allowed.includes(name);
  const isForbidden = (name: string): boolean =>
    forbidden === '*' || forbidden.includes(name) || (expect.tools.only === true && !listed(name));
  const underCalls = required.filter((name) => !called.includes(name));
  const outside = (name: string): boolean => isForbidden(name) || !listed(name);
  const { args, failures } = argsChecked(calls, expect, names);
  return {
    checks: [
      check(
        'tools.required',
        underCalls.map((name) => `${name} not called`),
      ),
      check(
        'tools.forbidden',
        called.filter((name) => isForbidden(name)).map((name) => `${name} called`),
      ),
      check('args', failures),
    ],
    overCalls: overCallsOf(calls, outside),
    underCalls,
    args,
  };
}

// Why the reply's cards fail the expected ones: a seed not shown, or too few or too many of a kind.
function cardFailures(expected: NonNullable<Expect['cards']>, cards: readonly unknown[], names: Names): string[] {
  const seen = cardsOf(cards, names);
  const library = libraryCardsOf(cards, names);
  return expected.flatMap((wanted) => {
    const { kind, seeds, min, max } = wanted;
    if (kind === 'library') {
      return libraryCardFailures(wanted, library);
    }
    const ofKind = seen.filter((card) => card.kind === kind);
    return [
      ...seeds.filter((seed) => !ofKind.some(({ name }) => name === seed)).map((seed) => `${kind} ${seed} not shown`),
      ...(min !== undefined && ofKind.length < min ? [`${ofKind.length} ${kind} cards, fewer than ${min}`] : []),
      ...(max !== undefined && ofKind.length > max ? [`${ofKind.length} ${kind} cards, more than ${max}`] : []),
    ];
  });
}

function outcomeChecks(trace: TurnTrace, expect: Expect, names: Names): Check[] {
  const reply = trace.reply ?? { text: '', cards: [], mapButtons: [], proposal: null };
  const checks: Check[] = [];
  if (expect.proposal !== undefined) {
    const wrong = proposalMismatches(expect.proposal, proposalOf(reply.proposal, names));
    checks.push(check('proposal', wrong.length === 0 ? [] : [`wrong or missing: ${wrong.join(', ')}`]));
  }
  if (expect.cards !== undefined) {
    checks.push(check('cards', cardFailures(expect.cards, reply.cards, names)));
  }
  if (expect.mapButtons !== undefined) {
    const wanted = expect.mapButtons.toSorted();
    const shown = [...reply.mapButtons].toSorted();
    checks.push(
      check('mapButtons', JSON.stringify(wanted) === JSON.stringify(shown) ? [] : [`shown [${shown.join(', ')}]`]),
    );
  }
  checks.push(...stepsChecks(expect, trace.reply));
  if (expect.text?.mentions !== undefined) {
    const missing = missingMentions(reply.text, expect);
    checks.push(
      check(
        'text.mentions',
        missing.map((mention) => `missing ${JSON.stringify(mention)}`),
      ),
    );
  }
  if (expect.text?.absent !== undefined) {
    const held = expect.text.absent.filter((word) => mentionedIn(reply.text, word));
    checks.push(
      check(
        'text.absent',
        held.map((word) => `holds ${JSON.stringify(word)}`),
      ),
    );
  }
  if (expect.text?.none === true) {
    checks.push(check('text.none', reply.text.trim() === '' ? [] : [`says ${JSON.stringify(reply.text)}`]));
  }
  if (expect.text?.maxChars !== undefined) {
    checks.push(check('text.maxChars', lengthFailures(reply.text, expect.text.maxChars)));
  }
  return checks;
}

// Whether the action is accepted and, when it asks, the text holds the mentions.
function recalledOf(action: Action | null, trace: TurnTrace, expect: Expect): boolean {
  if (action === null || !expect.actions.includes(action)) {
    return false;
  }
  return !action.includes('ASK') || missingMentions(trace.reply?.text ?? '', expect).length === 0;
}

// A turn passes when its action is one the case accepts, asking with the mentions, and every other check passes.
export function scoreTurn(trace: TurnTrace, expect: Expect, names: Names): TurnScore {
  const action = actionOf(trace, expect, names);
  const recalled = recalledOf(action, trace, expect);
  const tools = scoreTools(trace, expect, names);
  const actionCheck = check(
    'action',
    recalled ? [] : [trace.failure ?? `took ${action ?? 'none'}, expected ${expect.actions.join(' or ')}`],
  );
  const checks = [actionCheck, ...tools.checks, ...outcomeChecks(trace, expect, names)];
  return {
    action,
    accepted: expect.actions,
    recalled,
    observed: observedActionOf(trace),
    failure: trace.failure,
    checks,
    passed: checks.every(({ passed }) => passed),
    overCalls: tools.overCalls,
    underCalls: tools.underCalls,
    args: tools.args,
  };
}

// A scored turn of a case: its trace and score, or neither when a live case stopped before it.
export interface ScoredTurn {
  index: number;
  trace: TurnTrace | null;
  score: TurnScore | null;
}

export interface CaseScore {
  run: CaseRun;
  passed: boolean;
  turns: ScoredTurn[];
}

function parsedExpect(written: unknown): Expect | null {
  return written === null || written === undefined ? null : expectSchema.parse(written);
}

// A case passes when all its scored turns ran and passed. The last turn is scored by the case's expect, unless a live
// case gives the turn its own; a live case's other turns are scored when they give one.
export function scoreCase(run: CaseRun, names: Names): CaseScore {
  const last = run.turnExpects.length - 1;
  const turns = run.turnExpects.flatMap((written, index): ScoredTurn[] => {
    const expect = parsedExpect(written ?? (index === last ? run.expect : null));
    if (expect === null) {
      return [];
    }
    // A single or fixed-history case has one trace, of its last turn.
    const trace = (run.kind === 'live' ? run.turns[index] : index === last ? run.turns[0] : undefined) ?? null;
    return [{ index, trace, score: trace === null ? null : scoreTurn(trace, expect, names) }];
  });
  return { run, passed: turns.length > 0 && turns.every(({ score }) => score?.passed === true), turns };
}
