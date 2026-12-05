/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { APICallError, RetryError } from 'ai';
import { type LlmProvider } from '../common/llm-keys.js';
import {
  finishReason,
  modelWord,
  POLICY,
  type RunOutcome,
  type RunProperties,
  toolWords,
} from '../usage/usage-events.js';
import { NoAnswerError, type RepliedEnd, type RunObserver, type StepEnd, type ToolCallEnd } from './adapter.js';

// What one run of the model took (P08 ticket 19), kept as the run tells it and read once at its end for the usage
// event `assistant_run_completed` and the run's log line. One record for each run, so that two runs at once do not
// mix. It keeps counts, times and the names of the chat's own tools: never a tool's input or result, nor any text.

// The token counts of a run, summed over its steps. A count the provider did not give adds nothing.
export interface RunTokens {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export class RunRecord implements RunObserver {
  private readonly started: number;
  private readonly toolNames: string[] = [];
  private toolCalls = 0;
  private toolErrors = 0;
  private toolMs = 0;
  private steps = 0;
  private lastFinish: string | null = null;
  // The calls of the step now running that ran and threw.
  private thrownInStep = 0;
  private readonly tokens: RunTokens = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };

  // `registry`: the names of the tools the chat that runs has. `also`: the benchmark's observer, told all the same.
  constructor(
    private readonly provider: LlmProvider,
    private readonly registry: ReadonlySet<string>,
    private readonly userMessages: number,
    private readonly also?: RunObserver,
    private readonly now: () => number = (): number => performance.now(),
  ) {
    this.started = this.now();
  }

  toolEnded(call: ToolCallEnd): void {
    this.toolNames.push(call.name);
    this.toolCalls += 1;
    this.toolMs += call.ms;
    if ('error' in call) {
      this.toolErrors += 1;
      this.thrownInStep += 1;
    }
    this.also?.toolEnded(call);
  }

  stepEnded(step: StepEnd): void {
    this.steps += 1;
    this.lastFinish = step.finishReason;
    this.tokens.input += step.inputTokens ?? 0;
    this.tokens.output += step.outputTokens ?? 0;
    this.tokens.cacheRead += step.cacheReadTokens ?? 0;
    this.tokens.cacheWrite += step.cacheWriteTokens ?? 0;
    // A call the tool's schema refused never ran, so `toolEnded` did not hear of it: the step's failed calls beyond
    // those that ran and threw.
    const refused = step.toolErrors.length - this.thrownInStep;
    if (refused > 0) {
      this.toolErrors += refused;
      this.toolCalls += refused;
      this.toolNames.push(...step.toolErrors.map(({ name }) => name));
    }
    this.thrownInStep = 0;
    this.also?.stepEnded(step);
  }

  replied(reply: RepliedEnd): void {
    this.also?.replied(reply);
  }

  tokensUsed(): RunTokens {
    return { ...this.tokens };
  }

  // The event's properties, for a run that ended with `outcome`.
  properties(outcome: RunOutcome): RunProperties {
    const { input, output, cacheRead, cacheWrite } = this.tokens;
    return {
      model: modelWord(this.provider),
      via: this.provider,
      steps: this.steps,
      user_messages: this.userMessages,
      ...(POLICY.toolNames ? { tools: toolWords(this.toolNames, this.registry) } : {}),
      tool_calls: this.toolCalls,
      tool_errors: this.toolErrors,
      total_ms: Math.max(0, Math.round(this.now() - this.started)),
      tool_ms: Math.max(0, Math.round(this.toolMs)),
      finish: finishReason(this.lastFinish),
      outcome,
      ...(POLICY.tokens
        ? {
            input_tokens: input,
            output_tokens: output,
            cache_read_tokens: cacheRead,
            cache_write_tokens: cacheWrite,
          }
        : {}),
    };
  }
}

// How a run that threw ended, by the error's type only.
export function failedOutcome(error: unknown): Exclude<RunOutcome, 'answered'> {
  if (error instanceof NoAnswerError) {
    return 'no_answer';
  }
  if (error instanceof DOMException && (error.name === 'TimeoutError' || error.name === 'AbortError')) {
    return 'timeout';
  }
  if (APICallError.isInstance(error) || RetryError.isInstance(error)) {
    return 'model_error';
  }
  return 'error';
}
