/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

// Where the Tour (앱 둘러보기, P09) stands, decided from what the phone keeps and from the presses, with no screen.

// What the phone keeps of the Tour for each signed-in User: offered after Onboarding on this phone, running with the
// chapter reached, or left for good, finished or declined (건너뛰기, on the start sheet or in
// the guide's bubble).
export type TourKept =
  { state: 'offered' } | { state: 'running'; chapter: number } | { state: 'finished' } | { state: 'declined' };

// A step of the Tour, by its chapter and its place in the chapter, both from 0.
export interface At {
  chapter: number;
  step: number;
}

// What is on screen: nothing, the start sheet, the resume sheet, a step in Practice, or the end sheet.
export type TourPhase =
  | { kind: 'idle' }
  | { kind: 'offer'; at: At; resumed: boolean }
  | { kind: 'running'; at: At; replay: boolean }
  | { kind: 'ended' };

// The presses: "1분 둘러보기" or "이어서 둘러보기" (accept), "건너뛰기" on the start sheet (decline), 다음 or the lit
// thing (next), "건너뛰기" in the guide's bubble (skip), "진짜로 시작하기" (close), and "앱 둘러보기" in 내 정보 (replay).
export type TourEvent = 'accept' | 'decline' | 'next' | 'skip' | 'close' | 'replay';

export interface TourMove {
  phase: TourPhase;
  // What the phone keeps from now on; left out when it keeps what it had.
  keep?: TourKept;
}

// The number of steps of each chapter, in the Tour's order.
export type TourShape = readonly number[];

export const IDLE: TourPhase = { kind: 'idle' };

const FIRST: At = { chapter: 0, step: 0 };

// What waits for the User when the app shows the signed-in place. A User the phone keeps nothing for, as one who used
// the app before the Tour, is offered it once when `offerUnknown`. A cut-off Tour is offered again from the start of
// the chapter it reached when `resumes`, else from its start.
export function phaseAtStart(
  kept: TourKept | null,
  shape: TourShape,
  { offerUnknown, resumes }: { offerUnknown: boolean; resumes: boolean },
): TourPhase {
  if (kept === null) {
    return offerUnknown ? { kind: 'offer', at: FIRST, resumed: false } : IDLE;
  }
  if (kept.state === 'offered') {
    return { kind: 'offer', at: FIRST, resumed: false };
  }
  if (kept.state === 'running') {
    const chapter = Math.min(Math.max(kept.chapter, 0), shape.length - 1);
    return resumes && chapter > 0 ? { kind: 'offer', at: { chapter, step: 0 }, resumed: true } : offeredFromStart();
  }
  return IDLE;
}

function offeredFromStart(): TourPhase {
  return { kind: 'offer', at: FIRST, resumed: false };
}

// The step after `at`, or null after the last.
export function nextAt(at: At, shape: TourShape): At | null {
  const steps = shape[at.chapter] ?? 0;
  if (at.step + 1 < steps) {
    return { chapter: at.chapter, step: at.step + 1 };
  }
  for (let chapter = at.chapter + 1; chapter < shape.length; chapter += 1) {
    if ((shape[chapter] ?? 0) > 0) {
      return { chapter, step: 0 };
    }
  }
  return null;
}

// The step's place among all the Tour's steps, from 0, for the progress dots.
export function indexOf(at: At, shape: TourShape): number {
  return shape.slice(0, at.chapter).reduce((sum, steps) => sum + steps, 0) + at.step;
}

export function stepCount(shape: TourShape): number {
  return shape.reduce((sum, steps) => sum + steps, 0);
}

function running(at: At, replay: boolean): TourMove {
  return { phase: { kind: 'running', at, replay }, keep: { state: 'running', chapter: at.chapter } };
}

// What a press does. A press that means nothing where the Tour stands changes nothing. A replay from 내 정보 keeps the
// chapter reached as the Tour after Onboarding does, so that a cut-off replay is offered again too.
export function moveOf(phase: TourPhase, event: TourEvent, shape: TourShape): TourMove {
  if (event === 'replay') {
    return phase.kind === 'idle' ? running(FIRST, true) : { phase };
  }
  if (phase.kind === 'offer') {
    if (event === 'accept') {
      return running(phase.at, false);
    }
    return event === 'decline' ? { phase: IDLE, keep: { state: 'declined' } } : { phase };
  }
  if (phase.kind === 'running') {
    if (event === 'skip') {
      return { phase: IDLE, keep: { state: 'declined' } };
    }
    const next = event === 'next' ? nextAt(phase.at, shape) : undefined;
    if (next === undefined) {
      return { phase };
    }
    return next === null ? { phase: { kind: 'ended' }, keep: { state: 'finished' } } : running(next, phase.replay);
  }
  if (phase.kind === 'ended' && event === 'close') {
    return { phase: IDLE };
  }
  return { phase };
}

// Whether the Tour holds the main screen: its sheets or its steps are up, and the first run's cards wait behind it.
export function holdsScreen(phase: TourPhase): boolean {
  return phase.kind !== 'idle';
}

// Whether Practice is on: the screens answer from the Practice client, under "예시 화면".
export function practising(phase: TourPhase): boolean {
  return phase.kind === 'running' || phase.kind === 'ended';
}
