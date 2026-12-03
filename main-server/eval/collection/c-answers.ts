/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { modelThrough } from '../../src/assistant/model-port.js';
import { type AnsweredSession, type JudgementAnswer } from '../../src/global-events/judgement-answer.js';
import { pricesOf } from '../cost.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { type Asked, LIMITS } from './c-posters-call.ts';
import { ModelCalls } from './model-calls.ts';
import { type ReadPost } from './read-post.ts';

// The saved Judgements a set C run reads, one file per prompt variant in collection-c-experiments: `base` (Haiku 5.5,
// the prompt before P05-128) and `period-and-names` (P05-128). A run with SET_C_ASK=1 asks Haiku 5.5 through OpenRouter
// for a post its file lacks and saves the answer at once; EXPERIMENT_BUDGET_USD caps the spend of one run (USD 5).

const RUN = new URL('../results/collection-c-experiments/', import.meta.url);
const MODEL = 'anthropic/claude-haiku-5.5';

// An answer of the shape before P05-128: a flag `overPeriod`, no names, no period.
interface OldSession extends Omit<AnsweredSession, 'name' | 'period' | 'lines'> {
  overPeriod: boolean;
  lines: Pick<AnsweredSession['lines'], 'start' | 'end' | 'place'>;
}

function isOld(session: AnsweredSession | OldSession): session is OldSession {
  return 'overPeriod' in session;
}

// The old flag read as a period held every day at no stated hours, which is all it said.
export function inNewShape(answer: JudgementAnswer | null): JudgementAnswer | null {
  if (answer === null) {
    return null;
  }
  const sessions: (AnsweredSession | OldSession)[] = answer.sessions;
  return {
    announcesEvent: answer.announcesEvent,
    sessions: sessions.map((session) => {
      if (!isOld(session)) {
        return session;
      }
      const { start, end, place, overPeriod, lines } = session;
      return {
        start,
        end,
        place,
        name: null,
        period: overPeriod ? { weekdays: null, hours: { start: null, end: null }, except: [] } : null,
        lines: { start: lines.start, end: lines.end, place: lines.place, name: [], period: [] },
      };
    }),
  };
}

export class SavedAnswers {
  private readonly answers: Record<string, Asked>;
  private calls: ModelCalls | null = null;
  private spent = 0;

  constructor(
    private readonly variant: string,
    private readonly asks: boolean,
    private readonly budgetUsd: number,
  ) {
    const file = new URL(`${variant}.json`, RUN);
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written below
    this.answers = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as Record<string, Asked>) : {};
  }

  spentUsd(): number {
    return this.spent;
  }

  async of(post: ReadPost): Promise<Asked> {
    const saved = this.answers[post.post];
    if (saved !== undefined) {
      return { ...saved, judgement: { ...saved.judgement, answer: inNewShape(saved.judgement.answer) } };
    }
    if (!this.asks) {
      throw new Error(`${post.post} has no saved answer of ${this.variant}; SET_C_ASK=1 asks for it`);
    }
    if (this.spent >= this.budgetUsd) {
      throw new Error(`The budget of USD ${this.budgetUsd} is spent`);
    }
    const calls = await this.callsOf();
    const before = calls.usage().costUsd;
    const startedAt = Date.now();
    const judgement = await calls.judgement(post);
    const entry = { judgement, costUsd: calls.usage().costUsd - before, ms: Date.now() - startedAt };
    this.spent += entry.costUsd;
    this.answers[post.post] = entry;
    writeFileSync(new URL(`${this.variant}.json`, RUN), JSON.stringify(this.answers, null, 1));
    return entry;
  }

  private async callsOf(): Promise<ModelCalls> {
    const key = dotEnv()[EVAL_KEYS.openrouter] ?? '';
    if (key === '') {
      throw new Error(`Asking needs ${EVAL_KEYS.openrouter}`);
    }
    this.calls ??= new ModelCalls(
      {
        model: modelThrough('openrouter', key, MODEL, 'off'),
        asksForJudgements: true,
        limits: LIMITS,
        prices: await pricesOf('openrouter', MODEL),
        budgetUsd: this.budgetUsd,
      },
      { judgements: {}, choices: {} },
    );
    return this.calls;
  }
}
