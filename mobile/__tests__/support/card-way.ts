/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-17  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useEffect } from 'react';
import type { LookupAction } from '@/api/lookup-types';
import type { CardView } from '@/features/map/adapter';

// What the tests of a card's "길찾기" share: a class's card at a Place, the main server's ways to it, and a stand-in
// for the focus of the card's screen.

export type GuideAction = Extract<LookupAction, { kind: 'guide' }>;
export type Answer = () => Promise<GuideAction | null>;

export const HERE = { latitude: 37.4591, longitude: 126.9519 };
export const BOARD = { placeId: 'stop-a', label: '자연대 정류장', latitude: 37.4597, longitude: 126.9512 };
export const ALIGHT = { placeId: 'stop-b', label: '302동 정류장', latitude: 37.4489, longitude: 126.9524 };
export const PLACE = { placeId: 'p301', label: '301동', latitude: 37.45, longitude: 126.9527 };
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

export const byShuttle: Answer = () => Promise.resolve(BY_SHUTTLE);
export const onFoot: Answer = () => Promise.resolve(ON_FOOT);
export const none: Answer = () => Promise.resolve(null);
export const failing: Answer = () => Promise.reject(new Error('no answer'));

export function noop(): void {
  // Replaced by a promise's resolve.
}

// The screen's focus, which the hook follows, stood in for: it comes with the hook, and `leftAndCameBack` takes it away
// and gives it back, as another screen pushed over the map and closed again does.
const focus: { effect: (() => (() => void) | undefined) | null; leave: (() => void) | undefined } = {
  effect: null,
  leave: undefined,
};

function useFocusEffect(effect: () => (() => void) | undefined): void {
  useEffect(() => {
    focus.effect = effect;
    focus.leave = effect();
    return (): void => {
      focus.leave?.();
      focus.leave = undefined;
    };
  }, [effect]);
}

// In `expo-router`'s place.
export const router = { useFocusEffect };

export function leftAndCameBack(): void {
  focus.leave?.();
  focus.leave = focus.effect?.();
}
