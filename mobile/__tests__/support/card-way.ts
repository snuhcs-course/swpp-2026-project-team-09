/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useEffect } from 'react';
import type { Lookup, LookupAction, LookupCard } from '@/api/lookup-types';
import type { TapAnswer } from '@/features/assistant/use-tap-answer';
import type { CardView } from '@/features/map/adapter';

// What the tests of a card's "길찾기" share: a class's card at a Place, the main server's answers for that Place, and a
// stand-in for the focus of the card's screen.

export type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

export const HERE = { latitude: 37.4591, longitude: 126.9519 };
export const BOARD = { placeId: 'stop-a', label: '자연대 정류장', latitude: 37.4597, longitude: 126.9512 };
export const ALIGHT = { placeId: 'stop-b', label: '302동 정류장', latitude: 37.4489, longitude: 126.9524 };
const PLACE = { placeId: 'p301', label: '301동', latitude: 37.45, longitude: 126.9527 };
export const BY_SHUTTLE: GuideAction = { kind: 'guide', to: PLACE, ride: { board: BOARD, alight: ALIGHT } };
export const ON_FOOT: GuideAction = { kind: 'guide', to: PLACE };

export const CLASS: CardView = {
  id: 'class:q1',
  kind: 'class',
  mark: { type: 'place', place: 'class' },
  marker: { name: '강의 · 고급컴퓨터구조', short: '고급컴퓨터구조', count: 0, minutesOld: null },
  subLabel: '강의',
  title: '고급컴퓨터구조',
  lines: [],
  primary: { label: '길찾기', action: 'route' },
  secondary: null,
  position: HERE,
  placeId: 'p301',
};
export const NO_PLACE: CardView = { ...CLASS, id: 'class:q2' };
delete NO_PLACE.placeId;

const CARD: LookupCard = { title: '301동', subtitle: null, facts: [], note: null };

function answered(actions: LookupAction[]): TapAnswer {
  const lookup: Lookup & { card: LookupCard } = {
    kind: 'place',
    chips: [],
    lines: [],
    basis: [],
    scene: { people: [], places: [], routes: [], flags: [] },
    band: null,
    actions,
    card: CARD,
  };
  return { answer: lookup, failed: false, retry: noop };
}

function noop(): void {
  // Nothing to ask again here.
}

// The main server's answer for the card's Place: still asked, failed, or come with its way.
export const ASKING: TapAnswer = { answer: null, failed: false, retry: noop };
export const FAILED: TapAnswer = { answer: null, failed: true, retry: noop };
export const SHUTTLE = answered([BY_SHUTTLE]);
export const WALK = answered([ON_FOOT]);
export const NO_WAY = answered([]);

// The screen's focus, which the hook follows, stood in for: it comes with the hook, and `leaveScreen` takes it away,
// as another screen pushed over the map does.
const focus: { leave: (() => void) | undefined } = { leave: undefined };

function useFocusEffect(effect: () => (() => void) | undefined): void {
  useEffect(() => {
    focus.leave = effect();
    return (): void => {
      focus.leave?.();
      focus.leave = undefined;
    };
  }, [effect]);
}

// In `expo-router`'s place.
export const router = { useFocusEffect };

export function leaveScreen(): void {
  focus.leave?.();
  focus.leave = undefined;
}
