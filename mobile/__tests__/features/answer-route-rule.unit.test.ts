/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { AnswerReply, Plan } from '@/api/assistant-types';
import { EVENTS_ANSWER } from '@/api/mock/data/events-answer';
import { drawingOf } from '@/features/assistant/answer-marks';
import { linesOn, routeLineId, walksOf } from '@/features/assistant/answer-walks';
import { bandDay } from '@/screens/main/answer/time-bar';

// The answer frame's rule for a way (`mobile/README.md`, the user's decision of 2026-11-30): the way of the chosen
// candidate alone, on its own day, from where the User will be just before it; with no such place, no way; never a
// straight line; and the time card on the chosen candidate's day. One partition per clause.

function plan(index: number): Plan {
  const one = EVENTS_ANSWER.plans[index];
  if (one === undefined) {
    throw new Error(`The stored answer has no Plan ${String(index)}`);
  }
  return one;
}

// The first Plan with no origin known: the main server sends no person of the User and no way there.
function withoutOrigin(answer: AnswerReply): AnswerReply {
  const first = plan(0);
  const parts = first.parts.map((part) => (part.me ? { ...part, origin: null, walkMinutes: null } : part));
  const scene = { ...first.scene, people: [], routes: first.scene.routes.filter(({ role }) => role !== 'me') };
  return { ...answer, plans: [{ ...first, parts, scene }, ...answer.plans.slice(1)] };
}

describe('the way of an answer', () => {
  // Clause 1: with no origin, no way there and no "나".
  it('is none from nowhere: no line to the place and no "나" without an origin', () => {
    const answer = withoutOrigin(EVENTS_ANSWER);
    const drawing = drawingOf(answer, 0);

    expect(drawing.lines.map(({ points }) => points)).toEqual(
      answer.plans[0]?.scene.routes.map(({ from, to }) => [from, to]),
    );
    expect(answer.plans[0]?.scene.routes.some(({ role }) => role === 'me')).toBe(false);
    expect(drawing.things.some(({ id }) => id === 'answer:me')).toBe(false);
  });

  // Clause 2: a walk asked for whose path was not found is not drawn, never as a straight line.
  it('draws nothing of a walk asked for with no path', () => {
    const routes = plan(0).scene.routes;
    const lines = drawingOf(EVENTS_ANSWER, 0).lines;
    const lost = new Set(walksOf(routes).map(({ lineId }) => lineId));

    const path = [routes[0]?.from, routes[0]?.to].flatMap((point) => point ?? []);

    expect(linesOn(lines, new Map(), lost)).toEqual([]);
    expect(linesOn(lines, new Map([[routeLineId(0), path]]), lost)).toHaveLength(1);
  });

  // Clause 3: choosing another candidate draws that candidate's own way, from its own start.
  it("follows the chosen candidate: the third Plan's way, not the first's", () => {
    const third = drawingOf(EVENTS_ANSWER, 2);
    const own = plan(2).scene.routes.map(({ from, to }) => [from, to]);

    expect(third.lines.map(({ points }) => points)).toEqual(own);
  });

  // Clause 4: the time card says the chosen candidate's day when it is not today.
  it("dates the time card by the chosen candidate's own band", () => {
    const { band } = plan(1);

    expect(bandDay(band)).toBe('');
    expect(bandDay({ ...band, startAt: '2026-11-22T18:00:00+09:00' })).toBe('모레(일)');
  });
});
