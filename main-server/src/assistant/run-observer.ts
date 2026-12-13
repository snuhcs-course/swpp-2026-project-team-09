/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// What a run of a feature tells whoever observes it (adapter.ts runs the feature and tells it). Moved out of
// adapter.ts as it was; nothing here knows the model library (ADR 0005).

// Injection token of the run observer, which only the benchmark binds; each run has its own record (run-record.ts).
export const RUN_OBSERVER = 'RUN_OBSERVER';

// What a run tells its observer: each tool's call with its result or error and its time (`ms`), the end of each step,
// which is one model call, and the reply's text before the server added the Approval line. The benchmark records the
// tool results here, where they are produced, so that a run stopped at the step cap still has its last step's.
export interface RunObserver {
  toolEnded(call: ToolCallEnd): void;
  stepEnded(step: StepEnd): void;
  replied(reply: RepliedEnd): void;
}

// The model's own reply: its steps' text, or the fixed sentence when they wrote none, as replies were before the
// Approval line. `approvalLine` is whether the server added the line after it.
export interface RepliedEnd {
  modelText: string;
  approvalLine: boolean;
}

type ToolEnd = { result: unknown } | { error: unknown };
export type ToolCallEnd = { callId: string; name: string; input: unknown; ms: number } & ToolEnd;

export interface StepEnd {
  finishReason: string;
  // The step's tool calls that failed, those whose input the tool's schema refused before it ran among them, which
  // toolEnded never hears of.
  toolErrors: { callId: string; name: string; error: unknown }[];
  inputTokens: number | undefined;
  outputTokens: number | undefined;
  cacheReadTokens: number | undefined;
  cacheWriteTokens: number | undefined;
}
