/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { generateText, Output, stepCountIs, tool } from 'ai';
import { z } from 'zod';
import { type Model } from '../../src/assistant/adapter.js';
import { koreaNow } from '../../src/assistant/korea-time.js';
import { modelThrough } from '../../src/assistant/model-port.js';
import { type JudgementAnswer, judgementAnswerSchema } from '../../src/global-events/judgement-answer.js';
import { maskedPost } from '../../src/global-events/judgement-post.js';
import { addTokens, costOf, NO_TOKENS, type Prices, pricesOf } from '../cost.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { CRITERION, FIND_LINES, FIND_PLACE, placeList, PROMPTS, rulesHint } from './c-lab-prompts.ts';
import { type ReadPost } from './read-post.ts';

// The variants of set C's lab (SET-C.md, "The lab") and the one call each makes, saved per variant and post under
// eval/results/collection-c-lab/. A saved answer is read back instead of asked again. LAB_BUDGET_USD caps the spend of
// a run. The production checks judge every answer; a variant changes only what the model is asked.

export const LAB = new URL('../results/collection-c-lab/', import.meta.url);
export const HELD_OUT = new URL('../results/collection-c-held-out/', import.meta.url);
export const HELD_OUT_FRESH = new URL('../results/collection-c-held-out-fresh/', import.meta.url);
export const HELD_OUT_3 = new URL('../results/collection-c-held-out-3/', import.meta.url);

// Where a variant's answers and results are kept: the held-out read apart from the lab's development runs.
export function folderOf(variant: Pick<Variant, 'part'>): URL {
  if (variant.part === 'held-out') return HELD_OUT;
  if (variant.part === 'held-out-3') return HELD_OUT_3;
  return variant.part === 'held-out-fresh' ? HELD_OUT_FRESH : LAB;
}
export const HAIKU = 'anthropic/claude-haiku-5.5';
export const SONNET = 'anthropic/claude-sonnet-5.5';
export const OPUS = 'anthropic/claude-opus-5.5';

export interface Variant {
  name: string;
  model: string;
  prompt: 'base' | 'merged' | 'criterion' | 'examples' | 'screening';
  // The rules as they read before the fixes: a post that says its participants are chosen is still read by them.
  rulesBefore?: boolean;
  // true reads as the step does since fix 4: what the rules read waits for the Judgement to take the post for an event.
  holdsRules?: boolean;
  // The model names the campus Place from the whole list (C1) or by a tool (C2).
  place?: 'list' | 'tool';
  effort?: 'low' | 'medium' | 'high';
  posters?: boolean;
  // E1: a first call finds the lines; the second reads only them.
  twoCalls?: boolean;
  // G: the rules' reading as hints.
  hints?: boolean;
  // The part of set C it reads; the held-out part only once the thresholds are ruled (SET-C.md, "The held-out read").
  // `held-out-fresh` is the sample drawn after the first held-out part was analysed (SET-C.md, "A fresh held-out part").
  part?: 'development' | 'held-out' | 'held-out-fresh' | 'held-out-3';
}

export interface LabAnswer {
  answer: JudgementAnswer | null;
  // C: the Place the model named for each session, in its order.
  placeLabels: (string | null)[];
  failure: string | null;
  costUsd: number;
  ms: number;
  // Kept from the runs for the course's figures on (SET-C.md, "How this follows the course"); earlier answers lack them.
  tokens?: { input: number; output: number; calls: number };
  // The first 12 hex digits of SHA-256 over the variant's instructions, so that a prompt is versioned with its answers.
  promptHash?: string;
}

export interface LabContext {
  labels: string[];
  posters: Buffer[] | null;
  // G: the sittings the rules read, as lines.
  rules: string[];
}

const withPlaceSchema = z.strictObject({
  isEvent: z.boolean(),
  sessions: z.array(judgementAnswerSchema.shape.sessions.element.extend({ placeLabel: z.string().nullable() })),
});

const linesSchema = z.strictObject({ isEvent: z.boolean(), lines: z.array(z.string()) });

// The product's defaults (settings.ts) since set C's fix 5; the runs before it used 6,000 tokens.
const LIMITS = { timeoutMs: 120_000, maxOutputTokens: 12_000 };

// Candidate Places for a place as a notice writes it: by building number, then by a name it contains.
export function findPlace(text: string, labels: string[]): string[] {
  const numbers = new Set([...text.matchAll(/(\d+(?:-\d+)?)\s*동/gu)].map(([, number]) => number));
  const byNumber = labels.filter((label) => numbers.has(label.split(' ')[0]));
  const compact = text.replaceAll(/\s/gu, '');
  const byName = labels.filter((label) => {
    const name = label.replace(/^[\d-]+ /u, '').replaceAll(/\s|\(.*?\)/gu, '');
    return name.length >= 2 && compact.includes(name);
  });
  return [...new Set([...byNumber, ...byName])].slice(0, 6);
}

export function promptHashOf(variant: Variant): string {
  const instructions = instructionsOf(variant, { labels: [], posters: null, rules: [] });
  return createHash('sha256').update(instructions).digest('hex').slice(0, 12);
}

function instructionsOf(variant: Variant, context: LabContext): string {
  const place = variant.place === 'list' ? placeList(context.labels) : variant.place === 'tool' ? FIND_PLACE : '';
  return PROMPTS[variant.prompt] + place + (variant.hints === true ? rulesHint(context.rules) : '');
}

function costFrom(usage: { inputTokens?: number; outputTokens?: number }, prices: Prices): number {
  return costOf(addTokens(NO_TOKENS, { inputTokens: usage.inputTokens, outputTokens: usage.outputTokens }), prices);
}

function failureOf(error: unknown): string {
  return error instanceof Error ? error.message.slice(0, 400) : 'unknown';
}

// The production call's settings, with the variant's instructions, tools, effort and images.
async function call(
  variant: Variant,
  model: Model,
  post: ReadPost,
  text: string,
  context: LabContext,
): Promise<{ output: unknown; usage: { inputTokens?: number; outputTokens?: number } }> {
  const { title } = maskedPost({ title: post.title, text: '' });
  const header = `Today in Korea: ${koreaNow(post.now)}\nSource: ${post.source}\nTitle: ${title}\nNotice:\n${text}`;
  const images = variant.posters === true && context.posters !== null ? context.posters : [];
  const content = [
    { type: 'text' as const, text: images.length === 0 ? header : `${header}\nThe notice's poster images follow.` },
    ...images.map((image) => ({ type: 'image' as const, image })),
  ];
  const tools =
    variant.place === 'tool'
      ? {
          findPlace: tool({
            description: 'Candidate campus Places for a place as the notice writes it, as "number name".',
            inputSchema: z.object({ text: z.string() }),
            execute: ({ text: written }) => ({ candidates: findPlace(written, context.labels) }),
          }),
        }
      : undefined;
  const schema = variant.place === undefined ? judgementAnswerSchema : withPlaceSchema;
  const reasoning = variant.effort === undefined ? {} : { reasoning: { effort: variant.effort } };
  const { output, usage } = await generateText({
    model,
    instructions: instructionsOf(variant, context),
    messages: [{ role: 'user', content }],
    output: Output.object({ schema }),
    ...(tools === undefined ? {} : { tools, stopWhen: stepCountIs(4) }),
    maxRetries: 0,
    maxOutputTokens: LIMITS.maxOutputTokens,
    timeout: { totalMs: LIMITS.timeoutMs },
    providerOptions: { openrouter: { provider: { require_parameters: true, data_collection: 'deny' }, ...reasoning } },
  });
  return { output, usage };
}

// E1's first call: whether it is an event, and the lines that say when and where.
async function linesOf(model: Model, post: ReadPost): Promise<{ output: z.infer<typeof linesSchema>; usage: object }> {
  const { title, text } = maskedPost({ title: post.title, text: post.description });
  const { output, usage } = await generateText({
    model,
    instructions: FIND_LINES,
    messages: [{ role: 'user', content: `Today in Korea: ${koreaNow(post.now)}\nTitle: ${title}\nNotice:\n${text}` }],
    output: Output.object({ schema: linesSchema }),
    maxRetries: 0,
    maxOutputTokens: 2000,
    timeout: { totalMs: LIMITS.timeoutMs },
    providerOptions: { openrouter: { provider: { require_parameters: true, data_collection: 'deny' } } },
  });
  return { output, usage };
}

function asAnswer(output: unknown): { answer: JudgementAnswer; placeLabels: (string | null)[] } {
  const parsed = withPlaceSchema.safeParse(output);
  if (parsed.success) {
    const sessions = parsed.data.sessions.map(({ placeLabel: _label, ...session }) => session);
    return {
      answer: { ...parsed.data, sessions },
      placeLabels: parsed.data.sessions.map(({ placeLabel }) => placeLabel),
    };
  }
  const answer = judgementAnswerSchema.parse(output);
  return { answer, placeLabels: answer.sessions.map(() => null) };
}

// An answer saved before the product renamed `announcesEvent` to `isEvent` (P05, 2026-12-03): the same answer.
function renamed(answer: JudgementAnswer | null): JudgementAnswer | null {
  if (answer === null || 'isEvent' in answer) {
    return answer;
  }
  const { announcesEvent, ...rest } = answer as JudgementAnswer & { announcesEvent: boolean };
  return { ...rest, isEvent: announcesEvent };
}

export class Lab {
  private spent = 0;
  private readonly prices = new Map<string, Prices>();
  private readonly key = dotEnv()[EVAL_KEYS.openrouter] ?? '';

  constructor(private readonly budgetUsd: number) {
    mkdirSync(LAB, { recursive: true });
    mkdirSync(HELD_OUT, { recursive: true });
    mkdirSync(HELD_OUT_FRESH, { recursive: true });
    mkdirSync(HELD_OUT_3, { recursive: true });
  }

  spentUsd(): number {
    return this.spent;
  }

  async ask(variant: Variant, post: ReadPost, context: LabContext): Promise<LabAnswer> {
    const file = new URL(`${variant.name}.json`, folderOf(variant));
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the lab's own file, written below
    const saved = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, LabAnswer>) : {};
    const before = saved[post.post];
    // LAB_RETRY_FAILED=1 asks again a call that failed to reach the model, as the product retries a failed Judgement.
    const retry = process.env.LAB_RETRY_FAILED === '1' && before?.answer === null;
    if (before !== undefined && !retry) {
      return { ...before, answer: renamed(before.answer) };
    }
    if (this.key === '' || this.spent >= this.budgetUsd) {
      throw new Error(`${variant.name} has no answer for ${post.post}, and the lab may not ask (key or budget)`);
    }
    const entry = await this.asked(variant, post, context);
    this.spent += entry.costUsd;
    // A call the network dropped is no answer of the model: it is not saved, so that a rerun asks again.
    if (entry.failure !== null && /Cannot connect|fetch failed|ECONNRESET|ETIMEDOUT/u.test(entry.failure)) {
      throw new Error(`${variant.name} could not reach the model for ${post.post}: ${entry.failure}`);
    }
    saved[post.post] = entry;
    writeFileSync(file, JSON.stringify(saved, null, 1));
    return entry;
  }

  private async asked(variant: Variant, post: ReadPost, context: LabContext): Promise<LabAnswer> {
    const model = modelThrough('openrouter', this.key, variant.model, 'off');
    const prices = this.prices.get(variant.model) ?? (await pricesOf('openrouter', variant.model));
    // The fallback prices are for a model no list has; for these it means the list could not be read.
    if (prices.source === 'fallback') {
      throw new Error(`No listed prices for ${variant.model}: the price list could not be read`);
    }
    this.prices.set(variant.model, prices);
    const startedAt = Date.now();
    let costUsd = 0;
    const tokens = { input: 0, output: 0, calls: 0 };
    const count = (usage: { inputTokens?: number; outputTokens?: number }): void => {
      tokens.input += usage.inputTokens ?? 0;
      tokens.output += usage.outputTokens ?? 0;
      tokens.calls += 1;
    };
    const promptHash = promptHashOf(variant);
    try {
      let text = maskedPost({ title: post.title, text: post.description }).text;
      if (variant.twoCalls === true) {
        const first = await linesOf(model, post);
        costUsd += costFrom(first.usage, prices);
        count(first.usage);
        if (!first.output.isEvent || first.output.lines.length === 0) {
          const none = { isEvent: first.output.isEvent, sessions: [] };
          return {
            answer: none,
            placeLabels: [],
            failure: null,
            costUsd,
            ms: Date.now() - startedAt,
            tokens,
            promptHash,
          };
        }
        text = first.output.lines.join('\n');
      }
      const { output, usage } = await call(variant, model, post, text, context);
      costUsd += costFrom(usage, prices);
      count(usage);
      return { ...asAnswer(output), failure: null, costUsd, ms: Date.now() - startedAt, tokens, promptHash };
    } catch (error) {
      const failure = failureOf(error);
      return { answer: null, placeLabels: [], failure, costUsd, ms: Date.now() - startedAt, tokens, promptHash };
    }
  }
}

export { CRITERION };
