/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import {
  holdsScreen,
  IDLE,
  indexOf,
  moveOf,
  nextAt,
  phaseAtStart,
  practising,
  stepCount,
  type TourPhase,
} from '@/features/tour/rules';

// The Tour's state (P09) without a screen: what waits at the start, and what each press does.

const SHAPE = [3, 4];
const NEW_ONLY = { offerUnknown: false, resumes: false };

function runningAt(chapter: number, step: number, replay = false): TourPhase {
  return { kind: 'running', at: { chapter, step }, replay };
}

describe('the phase at the start', () => {
  it('offers the Tour from its start after Onboarding on this phone', () => {
    expect(phaseAtStart({ state: 'offered' }, SHAPE, NEW_ONLY)).toEqual({
      kind: 'offer',
      at: { chapter: 0, step: 0 },
      resumed: false,
    });
  });

  it('shows nothing for a User the phone keeps nothing for, unless such Users are offered it', () => {
    expect(phaseAtStart(null, SHAPE, NEW_ONLY)).toBe(IDLE);
    expect(phaseAtStart(null, SHAPE, { offerUnknown: true, resumes: false }).kind).toBe('offer');
  });

  it('shows nothing once the Tour was finished or declined', () => {
    expect(phaseAtStart({ state: 'finished' }, SHAPE, NEW_ONLY)).toBe(IDLE);
    expect(phaseAtStart({ state: 'declined' }, SHAPE, NEW_ONLY)).toBe(IDLE);
  });

  it('offers a cut-off Tour again from its start, or from its chapter when it resumes', () => {
    expect(phaseAtStart({ state: 'running', chapter: 1 }, SHAPE, NEW_ONLY)).toEqual({
      kind: 'offer',
      at: { chapter: 0, step: 0 },
      resumed: false,
    });
    expect(phaseAtStart({ state: 'running', chapter: 1 }, SHAPE, { offerUnknown: false, resumes: true })).toEqual({
      kind: 'offer',
      at: { chapter: 1, step: 0 },
      resumed: true,
    });
  });

  it('keeps a kept chapter past the last inside the Tour', () => {
    expect(phaseAtStart({ state: 'running', chapter: 9 }, SHAPE, { offerUnknown: false, resumes: true })).toEqual({
      kind: 'offer',
      at: { chapter: 1, step: 0 },
      resumed: true,
    });
  });
});

describe('the steps', () => {
  it('goes through a chapter, then to the next one, then ends', () => {
    expect(nextAt({ chapter: 0, step: 1 }, SHAPE)).toEqual({ chapter: 0, step: 2 });
    expect(nextAt({ chapter: 0, step: 2 }, SHAPE)).toEqual({ chapter: 1, step: 0 });
    expect(nextAt({ chapter: 1, step: 3 }, SHAPE)).toBeNull();
  });

  it('skips a chapter with no steps', () => {
    expect(nextAt({ chapter: 0, step: 0 }, [1, 0, 2])).toEqual({ chapter: 2, step: 0 });
  });

  it('counts the steps for the progress dots', () => {
    expect(stepCount(SHAPE)).toBe(7);
    expect(indexOf({ chapter: 0, step: 0 }, SHAPE)).toBe(0);
    expect(indexOf({ chapter: 1, step: 2 }, SHAPE)).toBe(5);
  });
});

describe('the presses', () => {
  const offer: TourPhase = { kind: 'offer', at: { chapter: 0, step: 0 }, resumed: false };

  it('starts at the offered step and keeps the chapter reached', () => {
    expect(moveOf(offer, 'accept', SHAPE)).toEqual({
      phase: runningAt(0, 0),
      keep: { state: 'running', chapter: 0 },
    });
    expect(moveOf(runningAt(0, 2), 'next', SHAPE)).toEqual({
      phase: runningAt(1, 0),
      keep: { state: 'running', chapter: 1 },
    });
  });

  it('ends after the last step, keeping it finished, and closes the end sheet', () => {
    const end = moveOf(runningAt(1, 3), 'next', SHAPE);
    expect(end).toEqual({ phase: { kind: 'ended' }, keep: { state: 'finished' } });
    expect(moveOf(end.phase, 'close', SHAPE)).toEqual({ phase: IDLE });
  });

  it('keeps a declined Tour from 건너뛰기, on the start sheet or in the guide’s bubble', () => {
    expect(moveOf(offer, 'decline', SHAPE)).toEqual({ phase: IDLE, keep: { state: 'declined' } });
    expect(moveOf(runningAt(1, 1), 'skip', SHAPE)).toEqual({ phase: IDLE, keep: { state: 'declined' } });
  });

  it('replays from the first step only while nothing of the Tour is up', () => {
    expect(moveOf(IDLE, 'replay', SHAPE)).toEqual({
      phase: runningAt(0, 0, true),
      keep: { state: 'running', chapter: 0 },
    });
    expect(moveOf(runningAt(0, 1), 'replay', SHAPE).phase).toEqual(runningAt(0, 1));
    expect(moveOf(runningAt(0, 2, true), 'next', SHAPE).phase).toEqual(runningAt(1, 0, true));
  });

  it('changes nothing for a press that means nothing where the Tour stands', () => {
    const running = runningAt(0, 1);
    expect(moveOf(running, 'accept', SHAPE).phase).toBe(running);
    expect(moveOf(offer, 'next', SHAPE).phase).toBe(offer);
    expect(moveOf(IDLE, 'next', SHAPE).phase).toBe(IDLE);
    expect(moveOf({ kind: 'ended' }, 'skip', SHAPE).keep).toBeUndefined();
  });
});

describe('what the Tour holds', () => {
  it('holds the main screen while any of it is up, and is in Practice from the first step to the end sheet', () => {
    const offer: TourPhase = { kind: 'offer', at: { chapter: 0, step: 0 }, resumed: false };
    expect([IDLE, offer, runningAt(0, 0), { kind: 'ended' } as const].map((phase) => holdsScreen(phase))).toEqual([
      false,
      true,
      true,
      true,
    ]);
    expect([IDLE, offer, runningAt(0, 0), { kind: 'ended' } as const].map((phase) => practising(phase))).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });
});
