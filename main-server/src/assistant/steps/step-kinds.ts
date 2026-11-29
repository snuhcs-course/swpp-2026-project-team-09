/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type MealInput, type MeetInput, type PlanInput, type ReplyStep, type StudyInput } from '../dto/answer.dto.js';

// The kinds of steps (moved out of all-steps.ts, which re-exports them).

export type Movable = MealInput | MeetInput | StudyInput;

// How each kind of answer stands among the steps: one that `moves` sets out from the step before it, one `fixed` keeps
// its own time. A new kind of answer (a party of its own, say) is added here, where the compiler asks for it, and, when
// it moves, to `Movable`, whose people take the asker's constraints. An app before `answers` chains a meal alone
// (`presentSteps`).
const STEP_KINDS: Record<PlanInput['kind'], 'moves' | 'fixed'> = {
  meal: 'moves',
  meet: 'moves',
  study: 'moves',
  events: 'fixed',
  quests: 'fixed',
  'new-quest': 'fixed',
};

export const isMovable = (input: PlanInput): input is Movable => STEP_KINDS[input.kind] === 'moves';

export const isFixed = ({ kind }: ReplyStep): boolean =>
  kind !== 'seat' && kind !== 'room' && STEP_KINDS[kind] === 'fixed';
