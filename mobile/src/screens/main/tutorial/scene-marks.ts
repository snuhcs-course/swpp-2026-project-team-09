/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { LatLng } from '@/api/types';
import type { TutorialChip, TutorialGuide, TutorialGuidePlace, TutorialStep } from '@/api/tutorial-types';
import { type LabelView, placeLabels, type Words } from '@/features/assistant/answer-labels';
import { type GuidePosition, markedPlacesOf, stepAt, stepsAtOnePlace, stepsOf } from '@/features/tutorial/guide';
import type { LabelSide, ToneKind } from '@/design-system';
import type { MarkerLook } from '@/map';

// A guide's scene on the map (P06 ticket 145): the item's places on the map's one mark in the guide's rose, the shown
// one chosen with the answer's pick label, its side chosen by room as an answer's are.

// The sides a scene's label may take, in order: never below, where the sheet stands.
const SIDES: readonly LabelSide[] = ['right', 'left', 'above'];

// The label's line under a place's name: its hours (the clock's chip), else its building line, else none.
export function sceneLabelLine({ chips, sub }: { chips?: TutorialChip[]; sub?: string }): string | null {
  return chips?.find(({ icon }) => icon === 'clock')?.words ?? sub ?? null;
}

// The side of the chosen mark's label at `chosen` of `points`: right, else left, else above, the first whose box stays
// inside the view's area and covers no other mark (`placeLabels`); without a view yet, the first with no other point
// within its reach.
export function sceneLabelSide(
  points: readonly LatLng[],
  chosen: number,
  words: Words,
  view: LabelView | null,
): LabelSide {
  const position = points[chosen];
  if (position === undefined) {
    return 'right';
  }
  const marks = points.map((point) => ({ position: point, symbol: point }));
  const [label] = placeLabels(marks, [{ point: chosen, position, words, sides: SIDES, kept: true }], view);
  return label?.side ?? 'right';
}

// What the scene's camera fits: the item's places and its spots', the User left out.
export function guideFitPoints(
  guide: TutorialGuide,
  kind: string | null,
  positionOf: (place: TutorialGuidePlace) => LatLng | null,
): LatLng[] {
  return markedPlacesOf(guide, kind).flatMap((place) => positionOf(place) ?? []);
}

export const GUIDE_PIN = 'tutorial-guide:';

export interface Pin {
  id: string;
  look: MarkerLook;
  position: LatLng;
  // The place's name, which the map reads out, and writes under the mark where `named`.
  label?: string;
  named?: boolean;
  // A step's pin shows that step; a spot's, that spot.
  step?: number;
  spot?: number;
  // Which is drawn on top: the chosen mark over the pale ones (#962's review).
  order: number;
}

// The scene's marks over the map's own; the chosen one over the others.
const PALE_ORDER = 3;
const CHOSEN_ORDER = 4;

export type PositionOf = (place: TutorialGuidePlace) => LatLng | null;

const GUIDE: ToneKind = 'guide';

// A guide place with no number, a kind's or a spot's: the guide's solid round with its compass and no words, as the
// layer's marks on the everyday map are (the user's phone, 2026-12-01).
const PLACE: MarkerLook = { kind: 'guide', form: 'pin', selected: false };

function candidate(number: number | null, faded: boolean): MarkerLook {
  return {
    kind: 'answer',
    symbol: { type: 'dot', role: 'candidate', number, kind: GUIDE, ...(faded ? { faded } : {}) },
    label: null,
  };
}

// The label's words of a chosen place: its name, then its hours or its building line in grey.
function wordsOf(name: string, place: { chips?: TutorialChip[]; sub?: string }): Words {
  return { tone: 'pick', title: name, line: sceneLabelLine(place), number: null, kind: GUIDE, quiet: true };
}

// While choosing a kind: every kind's places, pale, with their names under them.
export function choicePins(guide: TutorialGuide, positionOf: PositionOf): Pin[] {
  const seen = new Set<string>();
  return (guide.kinds ?? []).flatMap(({ steps }) =>
    steps.flatMap(({ place, name }): Pin[] => {
      const position = place === undefined ? null : positionOf(place);
      const key = position === null ? '' : `${String(position.latitude)},${String(position.longitude)}`;
      if (position === null || seen.has(key)) {
        return [];
      }
      seen.add(key);
      return [{ id: `${GUIDE_PIN}kind:${key}`, look: PLACE, position, label: name, order: PALE_ORDER }];
    }),
  );
}

// The pins of a step or of its spots, and the one shown, chosen: its index among them, its number (none for a spot)
// and its label's words.
interface Drawn {
  pins: Pin[];
  chosen: { index: number; number: number | null; words: Words } | null;
}

// One mark for the steps at one place, with the first's number, or the shown step's where it stands there; the shown
// one is chosen. At a step without a place, every mark is dimmed.
function stepPins(guide: TutorialGuide, position: GuidePosition, positionOf: PositionOf): Drawn {
  const steps = stepsOf(guide, position.kind);
  const now = stepAt(guide, position)?.index ?? 0;
  const placeless = steps[now]?.place === undefined;
  const drawn: Drawn = { pins: [], chosen: null };
  for (const group of stepsAtOnePlace(steps)) {
    const shown = group.includes(now);
    const at = shown ? now : (group[0] ?? 0);
    const step: TutorialStep | undefined = steps[at];
    const place = step?.place === undefined ? null : positionOf(step.place);
    if (step === undefined || place === null) {
      continue;
    }
    const name = step.name ?? step.title;
    if (shown) {
      drawn.chosen = { index: drawn.pins.length, number: at + 1, words: wordsOf(name, step) };
    }
    drawn.pins.push({
      id: `${GUIDE_PIN}step:${String(at)}`,
      look: candidate(at + 1, placeless),
      position: place,
      label: name,
      step: at,
      order: PALE_ORDER,
    });
  }
  return drawn;
}

// The spots of the step shown, the shown one chosen.
function spotPins(guide: TutorialGuide, position: GuidePosition, positionOf: PositionOf): Drawn {
  const spots = stepAt(guide, position)?.step.spots ?? [];
  const drawn: Drawn = { pins: [], chosen: null };
  spots.forEach((spot, at) => {
    const place = spot.place === undefined ? null : positionOf(spot.place);
    if (place === null) {
      return;
    }
    if (at === position.spot) {
      drawn.chosen = { index: drawn.pins.length, number: null, words: wordsOf(spot.name, spot) };
    }
    drawn.pins.push({
      id: `${GUIDE_PIN}spot:${String(at)}`,
      look: PLACE,
      position: place,
      label: spot.name,
      spot: at,
      order: PALE_ORDER,
    });
  });
  return drawn;
}

// The step's and its spots' pins, the shown spot chosen over its step, the chosen one drawn chosen with its label at
// the side its room gives (`sceneLabelSide`).
export function scenePins(
  guide: TutorialGuide,
  position: GuidePosition,
  positionOf: PositionOf,
  view: LabelView | null,
): Pin[] {
  const steps = stepPins(guide, position, positionOf);
  const spots = spotPins(guide, position, positionOf);
  const pins = [...steps.pins, ...spots.pins];
  const chosen =
    spots.chosen === null ? steps.chosen : { ...spots.chosen, index: steps.pins.length + spots.chosen.index };
  if (chosen === null) {
    return pins;
  }
  const side = sceneLabelSide(
    pins.map(({ position: point }) => point),
    chosen.index,
    chosen.words,
    view,
  );
  const drawn = [...pins];
  const pin = pins[chosen.index];
  if (pin !== undefined) {
    drawn[chosen.index] = {
      ...pin,
      order: CHOSEN_ORDER,
      look: {
        kind: 'answer',
        symbol: { type: 'dot', role: 'pick', number: chosen.number, kind: GUIDE },
        label: { ...chosen.words, side },
      },
    };
  }
  return drawn;
}
