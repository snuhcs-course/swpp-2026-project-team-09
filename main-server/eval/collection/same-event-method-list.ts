/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { BEFORE_P05_143_INSTRUCTIONS, P05_143_INSTRUCTIONS } from './same-event-prompts.ts';
import { type StepMode, type StepOptions } from './same-event-step.ts';

// The methods of the same-event step compared on set B (README.md, "Same-event misses"), each named as its kept answers
// are.

export interface Method {
  name: string;
  mode: StepMode;
  options: StepOptions;
  // Kept answers of an earlier run that this method may read before asking.
  reads?: URL;
  hangsha?: boolean;
  // The same-event choice's instructions, when not today's.
  instructions?: string;
  // Another model on the provider's path, for a row one tier up.
  modelId?: string;
}

const TODAY_ANSWERS = new URL(
  '../results/collection-held-out-ai-choice-anthropic-cachebreakpoints-edd356ae.json',
  import.meta.url,
);

// With the step's fixes: Drafts a Judgement read are candidates, a post with no time of its own read takes the one
// programme it links, and a title's day refuses another day. `placeTerms` marks the rows measured with ADR 0014's terms
// before P05-144.
const FIXED: StepOptions = { candidates: 'read', linkUnread: true };

// As production runs with every fix: the refusing rules before the AI, the title rule switched off, a period's days.
const CHOSEN: StepOptions = { ...FIXED, titles: 'off', periodWindow: true };

// The AI decides: no title rule and no refusing rule before it.
const AI_LED: StepOptions = { ...FIXED, titles: 'off', asks: 'every', refusals: false };

export const METHODS: Method[] = [
  { name: 'links', mode: 'rules', options: { titles: 'off' } },
  { name: 'links-title', mode: 'rules', options: {} },
  { name: 'links-dice-0.3', mode: 'rules', options: { titles: 0.3 } },
  { name: 'today', mode: 'ai', options: { placeTerms: true }, reads: TODAY_ANSWERS },
  { name: 'ai-every', mode: 'ai', options: { asks: 'every', placeTerms: true }, reads: TODAY_ANSWERS },
  { name: 'hangsha', mode: 'ai', options: {}, hangsha: true },
  { name: 'fixed-links', mode: 'rules', options: { ...FIXED, titles: 'off' } },
  { name: 'fixed-links-title', mode: 'rules', options: FIXED },
  { name: 'fixed-links-dice-0.3', mode: 'rules', options: { ...FIXED, titles: 0.3 } },
  {
    name: 'fixed-title-ai',
    mode: 'ai',
    options: { ...FIXED, placeTerms: true },
    instructions: BEFORE_P05_143_INSTRUCTIONS,
  },
  {
    name: 'fixed-ai-every',
    mode: 'ai',
    options: { ...FIXED, asks: 'every', placeTerms: true },
    instructions: BEFORE_P05_143_INSTRUCTIONS,
  },
  // The AI decides: candidates within a day, the link rule kept, no title rule and no refusing rule.
  {
    name: 'ai-led',
    mode: 'ai',
    options: { ...FIXED, titles: 'off', asks: 'every', refusals: false, placeTerms: true },
    instructions: P05_143_INSTRUCTIONS,
  },
  // The same, with the refusing rules and the title rule on top: what the hand-written rules add.
  {
    name: 'ai-led-with-rules',
    mode: 'ai',
    options: { ...FIXED, placeTerms: true },
    instructions: P05_143_INSTRUCTIONS,
  },
  // Either, with the AI's same enough for a session whose place failed (P05-144): no new call.
  {
    name: 'ai-led-trusted',
    mode: 'ai',
    options: { ...FIXED, titles: 'off', asks: 'every', refusals: false },
    reads: new URL('../results/same-event-methods/answers-ai-led.json', import.meta.url),
    instructions: P05_143_INSTRUCTIONS,
  },
  {
    name: 'ai-led-with-rules-trusted',
    mode: 'ai',
    options: FIXED,
    reads: new URL('../results/same-event-methods/answers-ai-led-with-rules.json', import.meta.url),
    instructions: P05_143_INSTRUCTIONS,
  },
  // With a period's days as candidates (P05-146); the answers of ai-led where the question is unchanged.
  {
    name: 'ai-led-147',
    mode: 'ai',
    options: { ...AI_LED, periodWindow: true },
    reads: new URL('../results/same-event-methods/answers-ai-led.json', import.meta.url),
    instructions: P05_143_INSTRUCTIONS,
  },
  { name: 'ai-led-145', mode: 'ai', options: { ...AI_LED, periodWindow: true } },
  {
    name: 'ai-led-145-sonnet',
    mode: 'ai',
    options: { ...AI_LED, periodWindow: true },
    modelId: 'anthropic/claude-sonnet-5.5',
  },
  // As production runs with every fix: the refusing rules before the AI, the title rule switched off.
  { name: 'production-145', mode: 'ai', options: CHOSEN },
  // The chosen method asked three times afresh, for p, pass@3 and pass^3 (README, "How this follows the course").
  ...[1, 2, 3].map((run) => ({ name: `chosen-r${run}`, mode: 'ai' as const, options: CHOSEN })),
];
