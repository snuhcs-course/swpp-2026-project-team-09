/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { generateText, Output } from 'ai';
import { type Model } from '../../src/assistant/adapter.js';
import { koreaNow } from '../../src/assistant/korea-time.js';
import { judgementAnswerSchema } from '../../src/global-events/judgement-answer.js';
import { maskedPost } from '../../src/global-events/judgement-post.js';
import { addTokens, costOf, NO_TOKENS, type Prices } from '../cost.ts';
import { type StoredJudgement } from './model-calls.ts';
import { INSTRUCTIONS } from '../../src/global-events/judgement-model.js';
import { type ReadPost } from './read-post.ts';

// The production Judgement's limits, JUDGEMENT_TIMEOUT_MS and JUDGEMENT_MAX_OUTPUT_TOKENS by default.
export const LIMITS = { timeoutMs: 60_000, maxOutputTokens: 4000 };

// One answer of a run of set C's experiments, with what it cost and how long it took.
export interface Asked {
  judgement: StoredJudgement;
  costUsd: number;
  ms: number;
}

// Named variant `posters`: the same call with the post's poster images after the notice. A value read from an image has
// no line of the notice to quote, so the checks that ask for one still stop it; the run shows how often.
export async function askWithPosters(model: Model, post: ReadPost, images: Buffer[], prices: Prices): Promise<Asked> {
  const { title, text } = maskedPost({ title: post.title, text: post.description });
  const startedAt = Date.now();
  try {
    const { output, finalStep, usage } = await generateText({
      model,
      instructions: INSTRUCTIONS,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Today in Korea: ${koreaNow(post.now)}\nSource: ${post.source}\nTitle: ${title}\nNotice:\n${text}\nThe notice's poster images follow.`,
            },
            ...images.map((image) => ({ type: 'image' as const, image })),
          ],
        },
      ],
      output: Output.object({ schema: judgementAnswerSchema }),
      maxRetries: 0,
      maxOutputTokens: LIMITS.maxOutputTokens,
      timeout: { totalMs: LIMITS.timeoutMs },
      providerOptions: { openrouter: { provider: { require_parameters: true, data_collection: 'deny' } } },
    });
    const tokens = addTokens(NO_TOKENS, {
      inputTokens: usage.inputTokens,
      outputTokens: usage.outputTokens,
      cacheReadTokens: usage.inputTokenDetails.cacheReadTokens,
      cacheWriteTokens: usage.inputTokenDetails.cacheWriteTokens,
    });
    return {
      judgement: { answer: output, failure: null, modelId: finalStep.response.modelId },
      costUsd: costOf(tokens, prices),
      ms: Date.now() - startedAt,
    };
  } catch (error) {
    const failure = error instanceof Error ? error.message.slice(0, 500) : 'unknown';
    return { judgement: { answer: null, failure, modelId: null }, costUsd: 0, ms: Date.now() - startedAt };
  }
}
