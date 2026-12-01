/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { MEAL_ANSWER } from '@/api/mock/data/meal-answer';
import type { LatLng } from '@/api/types';
import { ANSWER_SYMBOL_BOX, mapMark } from '@/design-system';
import { atPoint, inView } from '@/map';
import { MEAL_ANSWER_MENUS } from '@/api/mock/data/meal-answer-menus';
import type { LabelView } from '@/features/assistant/answer-labels';
import { drawingOf } from '@/features/assistant/answer-marks';
import { minutesOf, seen, thingOf } from '../support/answer-marks';
import { FIRST_CAMERA, viewAt } from '../support/answer-view';

// Each meal candidate's minutes left out on their own (P04 ticket 84): only where they have no room, nearer numbers
// placed first, never because an earlier candidate had none.

// The emulator's first view of the stored "뭐 먹을까" answer (2026-11-26), with the everyday Friends' faces. Two of
// them stand over 자하연식당 2층's round (5) and one over 학생회관식당's (3): the map leaves those out (`facesClearOf`).
const EMULATOR_VIEW: LabelView = {
  camera: { centre: { latitude: 37.451688817, longitude: 126.95058 }, zoom: 14.7860472 },
  size: { width: 411.42856, height: 914.28571 },
  area: { top: 176, right: 395.42856, bottom: 594.47618, left: 16 },
  avoid: [
    { latitude: 37.45952, longitude: 126.95209 },
    { latitude: 37.46108, longitude: 126.9527 },
    { latitude: 37.45799, longitude: 126.94868 },
    { latitude: 37.46271, longitude: 126.951 },
    { latitude: 37.45848, longitude: 126.95523 },
    { latitude: 37.46097, longitude: 126.95338 },
    { latitude: 37.45519, longitude: 126.95325 },
  ],
  fontScale: 1,
};

// A Friend's face drawn at the right of 학생회관식당 (3), clear of its round: the map draws it, so 3's minutes have no room.
// A face sits on its centre (P06-143), so it stands just beyond the round, where the minutes would run.
function faceBeside3(): LatLng {
  const round = thingOf(drawingOf(MEAL_ANSWER_MENUS, 0, undefined, EMULATOR_VIEW), 'answer:candidate:학생회관식당');
  const { x, y } = inView(round.position, EMULATOR_VIEW.camera, EMULATOR_VIEW.size);
  // Its box clear of the round's symbol box by a point, so that the map draws it.
  const beside = ANSWER_SYMBOL_BOX / 2 + mapMark.size.chosen / 2 + 1;
  return atPoint({ x: x + beside, y }, EMULATOR_VIEW.camera, EMULATOR_VIEW.size);
}

// Partitions: a candidate after one without room; faces the map leaves out over the rounds. Expected values: the
// emulator's view, where 3, 4 and 5 all have room at one side once no face that is not drawn stands in the way; with the
// faces on their centre (P06-143) 자하연식당 2층's minutes find room at their first side, the right.
describe("a meal candidate's minutes after one without room", () => {
  it('stay where they have room, though the candidate before them has none', () => {
    const view = { ...EMULATOR_VIEW, avoid: [...(EMULATOR_VIEW.avoid ?? []), faceBeside3()] };
    const drawing = drawingOf(MEAL_ANSWER_MENUS, 0, undefined, view);

    expect(minutesOf(drawing, '학생회관식당')).toBeNull();
    expect(minutesOf(drawing, '3식당')).toMatchObject({ side: 'right', title: '19분' });
    expect(minutesOf(drawing, '자하연식당 2층')).toMatchObject({ side: 'right', title: '22분' });
    expect(seen(drawing, 'answer:candidate:학생회관식당').symbol).toMatchObject({ number: 3 });
  });
});

describe('the faces a meal candidate’s minutes keep clear of', () => {
  it('are only those the map draws, not those it leaves out over a candidate’s round', () => {
    const drawing = drawingOf(MEAL_ANSWER_MENUS, 0, undefined, EMULATOR_VIEW);

    expect(minutesOf(drawing, '학생회관식당')).toMatchObject({ side: 'right', title: '16분' });
    expect(minutesOf(drawing, '자하연식당 2층')).toMatchObject({ side: 'right', title: '22분' });
  });
});

// Partitions: an answer other than a meal's with menus, whose candidates are name tags. Expected values: ticket 13's
// rule, kept for them: once one has no tag, none after it has one.
describe("the name tags of an answer's candidates without menus", () => {
  it('are still left out from the lowest rank upward', () => {
    const drawing = drawingOf(MEAL_ANSWER, 0, undefined, viewAt(FIRST_CAMERA));
    const tagged = MEAL_ANSWER.plans
      .map((plan) => drawing.things.find(({ id }) => id === `answer:candidate:${plan.place.label}`))
      .flatMap((thing) =>
        thing?.look.kind === 'answer' && thing.look.symbol !== null ? [thing.look.label !== null] : [],
      );

    expect(tagged).toEqual(tagged.toSorted((one, other) => Number(other) - Number(one)));
  });
});
