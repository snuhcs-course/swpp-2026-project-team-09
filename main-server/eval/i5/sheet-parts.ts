/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type EvalCase } from '../cases.ts';
import { type Expect } from '../expect.ts';
import { isRecord } from '../readers.ts';
import { type ReplyTrace } from '../trace.ts';

// The parts of the sheets for a person (eval/i5/sheets-cli.ts): a fixed-seed shuffle, a case's expectation in plain
// words, and what a reply drew, as text.

// mulberry32: a small generator that gives the same numbers for the same seed on every machine.
export function random(seed: number): () => number {
  let state = seed;
  return () => {
    state = Math.trunc(state + 0x6d_2b_79_f5);
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function shuffled<T>(items: readonly T[], next: () => number): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const other = Math.floor(next() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const ACTION_WORDS: Record<string, string> = {
  TOOL: 'answers with a tool, drawn on the map or in words',
  ASK: 'asks back',
  PROPOSE: 'proposes a 파티',
  REFUSE: 'declines',
  CHAT: 'replies in words with no tool',
  'TOOL+ASK': 'answers and asks back',
  'PROPOSE+ASK': 'proposes and asks back',
};

// Mentions as words: a list of words of which any one counts is written "a / b".
function mentionWords(list: readonly (string | string[])[]): string {
  return list.map((item) => (typeof item === 'string' ? item : item.join(' / '))).join('; ');
}

// One expectation in plain words: what it does, the tools it calls and never calls, the arguments, and the words.
export function inWords(expect: Expect): string {
  const parts = [
    expect.actions.map((action) => ACTION_WORDS[action] ?? action).join(', or '),
    expect.tools.required.length > 0 ? `calls ${expect.tools.required.join(', ')}` : '',
    expect.tools.forbidden === '*'
      ? 'calls no tool'
      : expect.tools.forbidden.length > 0
        ? `never ${expect.tools.forbidden.join(', ')}`
        : '',
    Object.keys(expect.args).length > 0 ? `with ${JSON.stringify(expect.args)}` : '',
    expect.text?.mentions === undefined ? '' : `says ${mentionWords(expect.text.mentions)}`,
    expect.text?.absent === undefined ? '' : `never says ${expect.text.absent.join(', ')}`,
    expect.text?.none === true ? 'writes no words beside what is drawn' : '',
    expect.text?.maxChars === undefined ? '' : `at most ${expect.text.maxChars} characters`,
  ];
  return parts.filter((part) => part !== '').join('; ');
}

// A case's expectation, its last turn's or, for a live case, every turn's.
export function expectedOf(evalCase: EvalCase): string {
  const turns = evalCase.turns.flatMap((turn) => ('user' in turn && turn.expect !== undefined ? [turn.expect] : []));
  if (turns.length > 1) {
    return turns.map((expect, index) => `(${index + 1}) ${inWords(expect)}`).join(' ');
  }
  const last = evalCase.expect ?? turns[0];
  return last === undefined ? '' : inWords(last);
}

// The name an item of a reply shows: its name, restaurant, title or label, or that of a record under one of them.
function named(item: unknown): string {
  if (!isRecord(item)) {
    return '';
  }
  for (const key of ['name', 'restaurant', 'title', 'label']) {
    const value = item[key];
    if (typeof value === 'string') {
      return value;
    }
    if (isRecord(value) && typeof value.name === 'string') {
      return value.name;
    }
  }
  return '';
}

function partsText(parts: unknown): string {
  return Array.isArray(parts)
    ? parts.map((part) => (isRecord(part) && typeof part.text === 'string' ? part.text : '')).join('')
    : '';
}

// An answer's or a refusal's lines as text, a line after another.
function lineText(lines: unknown): string {
  return Array.isArray(lines) ? lines.map((line) => partsText(line)).join(' / ') : '';
}

function fieldOf(record: unknown, key: string): unknown {
  return isRecord(record) ? record[key] : undefined;
}

// What a reply drew, as text: the answer's plans, the Lookup's lines, the cards, the refusal and the map buttons.
export function drawnOf(reply: ReplyTrace): string {
  const parts: string[] = [];
  const answer = fieldOf(reply, 'answer');
  if (isRecord(answer)) {
    const plans: unknown[] = Array.isArray(answer.plans) ? answer.plans : [];
    const names = plans.map((plan) => named(plan)).filter((name) => name !== '');
    parts.push(names.length > 0 ? `answer: ${names.slice(0, 4).join(', ')}` : 'answer with no plan');
  }
  const lookup = fieldOf(reply, 'lookup');
  if (isRecord(lookup)) {
    parts.push(`${String(lookup.kind)}: ${lineText(lookup.lines)}`);
  }
  for (const card of reply.cards) {
    parts.push(`card ${card.kind}: ${named(fieldOf(card, 'library')) || named(card)}`);
  }
  const refusal = fieldOf(reply, 'refusal');
  if (isRecord(refusal)) {
    parts.push(`refusal: ${lineText(refusal.lines)}`);
  }
  if (reply.mapButtons.length > 0) {
    parts.push(`map button ${reply.mapButtons.join(', ')}`);
  }
  const text = parts.join('; ');
  return text === '' ? 'nothing drawn' : text.slice(0, 220);
}

// An answer to draw for the sheet: its case, its feature, whether the rules passed it, and whether its case is a long
// conversation (5 or more turns).
export interface Drawable {
  id: string;
  feature: string;
  passed: boolean;
  long: boolean;
}

// `perSide` answers the rules passed and `perSide` they failed, each side drawn by its own turn of the features, so
// that no feature falls to one side only, each side starting at a seeded feature; in about a quarter of the draws,
// chosen by the seed, a long conversation's turn is taken first where its feature has one. One answer per case. The two sides are shuffled together.
export function drawBalanced<Item extends Drawable>(
  items: readonly Item[],
  features: readonly string[],
  perSide: number,
  next: () => number,
): Item[] {
  const pool = shuffled(items, next);
  const used = new Set<string>();
  const side = (passed: boolean): Item[] => {
    const taken: Item[] = [];
    // A seeded start into the features, so that the features left with one answer fewer differ by the seed, and a
    // seeded quarter of the draws that take a long conversation first, so that it lands on no fixed features.
    const offset = Math.floor(next() * features.length);
    for (let round = 0; taken.length < perSide && round < features.length * perSide * 2; round += 1) {
      const feature = features[(offset + round) % features.length];
      const fits = (item: Item): boolean => !used.has(item.id) && item.feature === feature && item.passed === passed;
      const long = next() < 0.25;
      const pick = (long ? pool.find((item) => fits(item) && item.long) : undefined) ?? pool.find((item) => fits(item));
      if (pick !== undefined) {
        taken.push(pick);
        used.add(pick.id);
      }
    }
    return taken;
  };
  return shuffled([...side(true), ...side(false)], next);
}
