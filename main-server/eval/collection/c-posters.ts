/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { modelThrough } from '../../src/assistant/model-port.js';
import { judgementAnswerSchema } from '../../src/global-events/judgement-answer.js';
import { maskedPost } from '../../src/global-events/judgement-post.js';
import { downscaled } from '../../src/global-events/poster-images.js';
import { askPosterReading } from '../../src/global-events/poster-reading.js';
import { addTokens, costOf, NO_TOKENS, pricesOf } from '../cost.ts';
import { dotEnv, EVAL_KEYS } from '../options.ts';
import { LIMITS } from './c-posters-call.ts';
import { type ReadPost } from './read-post.ts';
import { type PosterReadings } from './reading.ts';

// Two readings of a development post's saved posters (`posters.yaml`), as the step reads them (P05-134): the same
// downscaling, the same call, asked twice. Saved in collection-c-experiments/poster-readings.json and read back; with
// SET_C_ASK=1 a missing one is asked of Haiku 5.5 through OpenRouter, within the run's budget.

const RUN = new URL('../results/collection-c-experiments/poster-readings.json', import.meta.url);
const MODEL = 'anthropic/claude-haiku-5.5';

interface Saved {
  first: unknown;
  second: unknown;
  costUsd: number;
  images: number;
}

function postersOf(post: string): Buffer[] {
  const text = readFileSync(new URL('posters.yaml', import.meta.url), 'utf8');
  return [...text.matchAll(/post: (\S+)\n\s+file: (\S+)/gu)]
    .filter(([, each]) => each === post)
    .map(([, , file]) => readFileSync(new URL(file ?? '', import.meta.url)));
}

export class SavedPosterReadings {
  private readonly saved: Record<string, Saved>;
  private spent = 0;

  constructor(
    private readonly asks: boolean,
    private readonly budgetUsd: number,
  ) {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the run's own file, written below
    this.saved = existsSync(RUN) ? (JSON.parse(readFileSync(RUN, 'utf8')) as Record<string, Saved>) : {};
  }

  spentUsd(): number {
    return this.spent;
  }

  costs(): number[] {
    return Object.values(this.saved).map(({ costUsd }) => costUsd);
  }

  // Null for a post with no saved poster.
  async of(post: ReadPost): Promise<PosterReadings | null> {
    const kept = this.saved[post.post];
    if (kept !== undefined) {
      return { first: judgementAnswerSchema.parse(kept.first), second: judgementAnswerSchema.parse(kept.second) };
    }
    const files = postersOf(post.post);
    if (files.length === 0) {
      return null;
    }
    if (!this.asks) {
      throw new Error(`${post.post} has no saved poster readings; SET_C_ASK=1 asks for them`);
    }
    if (this.spent >= this.budgetUsd) {
      throw new Error(`The budget of USD ${this.budgetUsd} is spent`);
    }
    const images = await Promise.all(files.slice(0, 3).map((file) => downscaled(file)));
    const model = modelThrough('openrouter', dotEnv()[EVAL_KEYS.openrouter] ?? '', MODEL, 'off');
    const masked = maskedPost({ title: post.title, text: post.description });
    const first = await askPosterReading(model, masked, images, post.now, LIMITS);
    const second = await askPosterReading(model, masked, images, post.now, LIMITS);
    const tokens = [first.usage, second.usage].reduce(
      (sum, usage) =>
        addTokens(sum, {
          inputTokens: usage.inputTokens,
          outputTokens: usage.outputTokens,
          cacheReadTokens: usage.inputTokenDetails.cacheReadTokens,
          cacheWriteTokens: usage.inputTokenDetails.cacheWriteTokens,
        }),
      NO_TOKENS,
    );
    const costUsd = costOf(tokens, await pricesOf('openrouter', MODEL));
    this.spent += costUsd;
    this.saved[post.post] = { first: first.answer, second: second.answer, costUsd, images: images.length };
    writeFileSync(RUN, JSON.stringify(this.saved, null, 1));
    return { first: first.answer, second: second.answer };
  }
}
