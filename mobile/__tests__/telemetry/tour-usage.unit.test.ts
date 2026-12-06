/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { forgetUser, noteTabTourEnded, noteTabTourShown, noteTourMove, POLICY } from '@/telemetry';
import type { TourPhaseShape } from '@/telemetry/tour';
import type { FakeClient } from '../support/posthog';
import { outsideRegistry, recorded, startUsage } from '../support/usage-actions';

// The Tour's usage events (P08 ticket 21), worked out from each move of its state machine: its start by how it began,
// each step reached, and its end by how it ended. Only chapter and step numbers and fixed words.

const IDLE: TourPhaseShape = { kind: 'idle' };
const ENDED: TourPhaseShape = { kind: 'ended' };
const offer = (resumed: boolean, chapter = 0): TourPhaseShape => ({
  kind: 'offer',
  at: { chapter, step: 0 },
  resumed,
});
const running = (chapter: number, step: number, replay = false): TourPhaseShape => ({
  kind: 'running',
  at: { chapter, step },
  replay,
});

let client: FakeClient;

beforeEach(() => {
  client = startUsage();
  POLICY.tour = true;
});

afterEach(() => {
  expect(outsideRegistry(recorded(client))).toEqual([]);
  POLICY.tour = false;
  forgetUser();
  delete process.env.EXPO_PUBLIC_POSTHOG_TOKEN;
});

function sent(): [string, Record<string, unknown>][] {
  return recorded(client).map(({ event, properties }) => [
    event,
    Object.fromEntries(
      Object.entries(properties).filter(([name]) => ['how', 'chapter', 'step', 'replay', 'tab'].includes(name)),
    ),
  ]);
}

describe('a move of the Tour', () => {
  it.each<[string, TourPhaseShape, TourPhaseShape, string, number]>([
    ['the first offer accepted', offer(false), running(0, 0), 'first_offer', 0],
    ['an offer made again, from the chapter reached', offer(true, 2), running(2, 0), 'resume', 2],
    ['a replay from 내 정보', IDLE, running(0, 0, true), 'replay', 0],
    ['a replay after it ended', ENDED, running(0, 0, true), 'replay', 0],
  ])('tells %s as its start and its first step', (_what, phase, next, how, chapter) => {
    noteTourMove(phase, next);

    expect(sent()).toEqual([
      ['tour_started', { how, chapter }],
      ['tour_step_reached', { chapter, step: 0, replay: how === 'replay' }],
    ]);
  });

  it('tells each step reached, with no second start', () => {
    noteTourMove(running(0, 0), running(0, 1));
    noteTourMove(running(0, 1), running(1, 0));

    expect(sent()).toEqual([
      ['tour_step_reached', { chapter: 0, step: 1, replay: false }],
      ['tour_step_reached', { chapter: 1, step: 0, replay: false }],
    ]);
  });

  it.each<[string, TourPhaseShape, TourPhaseShape, Record<string, unknown>]>([
    ['its last step passed', running(4, 2), ENDED, { how: 'finished', replay: false, chapter: 4, step: 2 }],
    ['건너뛰기 at a step', running(1, 3, true), IDLE, { how: 'stopped', replay: true, chapter: 1, step: 3 }],
    ['건너뛰기 on its offer', offer(false), IDLE, { how: 'skipped', replay: false }],
  ])('tells %s as its end', (_what, phase, next, ended) => {
    noteTourMove(phase, next);

    expect(sent()).toEqual([['tour_ended', ended]]);
  });
});

describe('a move of the Tour that tells nothing', () => {
  it('changes neither its start, a step nor its end', () => {
    noteTourMove(IDLE, offer(false));
    noteTourMove(IDLE, IDLE);
    noteTourMove(ENDED, IDLE);

    expect(sent()).toEqual([]);
  });

  it('sends nothing while the policy does not name the Tour', () => {
    POLICY.tour = false;
    noteTourMove(offer(false), running(0, 0));
    noteTabTourShown('events', 0);
    noteTabTourEnded('events', 0);

    expect(sent()).toEqual([]);
  });
});

describe("a tab's own tour", () => {
  it('tells each step shown and where it ended, by the tab and the step', () => {
    noteTabTourShown('today', 0);
    noteTabTourShown('today', 1);
    noteTabTourEnded('today', 1);

    expect(sent()).toEqual([
      ['tab_tour_shown', { tab: 'today', step: 0 }],
      ['tab_tour_shown', { tab: 'today', step: 1 }],
      ['tab_tour_ended', { tab: 'today', step: 1 }],
    ]);
  });
});
