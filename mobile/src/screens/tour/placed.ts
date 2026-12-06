/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useEffect, useEffectEvent, useState } from 'react';
import type { Anchors, Rect } from '@/features/tour/anchors';
import type { At } from '@/features/tour/rules';
import { type AnchorName, CHAPTERS, type TourStep } from '@/features/tour/script';

// Where the running step's thing is in the Tour's layer (P09). A step's thing is found by its anchor; while it is not
// on screen yet, as an answer on its way, the last step's place stays. One not found in time is given up on.

// How long a step of the Tour waits for its anchor before its bubble shows alone.
const ANCHOR_WAIT_MS = 6000;
// How long the hole waits for a found anchor's place before it is taken as the screen's corner, as where nothing
// measures.
const MEASURE_WAIT_MS = 300;
// An anchor is measured again for this long after its step starts, while sheets and answers settle.
const SETTLE_MS = 1400;
const SETTLE_EVERY_MS = 200;
// Room around the lit thing.
const PAD = 6;
const NO_PLACE: Rect = { x: 0, y: 0, width: 0, height: 0 };

export function keyOf(at: At): string {
  return `${String(at.chapter)}-${String(at.step)}`;
}

export function stepAt(at: At): TourStep | null {
  return CHAPTERS[at.chapter]?.steps[at.step] ?? null;
}

function padded(rect: Rect, anchor: AnchorName): Rect {
  const pad = anchor === 'map.area' ? 0 : PAD;
  return { x: rect.x - pad, y: rect.y - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 };
}

// A step's place as it was last measured, the step it belongs to (`item`), and null for an anchor given up on.
export interface Placed<T> {
  key: string;
  item: T;
  hole: Rect | null;
}

// The step to place: its key, the anchor it lights and what the caller knows it by.
export interface PlacedTarget<T> {
  key: string;
  anchor: AnchorName;
  item: T;
}

// A step of the Tour as a target.
export function targetOf(at: At | null): PlacedTarget<At> | null {
  const step = at === null ? null : stepAt(at);
  return at === null || step === null ? null : { key: keyOf(at), anchor: step.anchor, item: at };
}

function sameRect(one: Rect | null, other: Rect): boolean {
  return (
    one !== null && one.x === other.x && one.y === other.y && one.width === other.width && one.height === other.height
  );
}

// Calls `place` with a found anchor's place at once and again while it settles; one that never measures is placed at
// the corner.
function useMeasuring(
  key: string | null,
  found: boolean,
  moved: number,
  measure: () => Promise<Rect | null>,
  place: (rect: Rect) => void,
): void {
  const measureNow = useEffectEvent(measure);
  const placeNow = useEffectEvent(place);
  useEffect((): (() => void) | void => {
    if (key === null || !found) {
      return;
    }
    let measured = false;
    const again = (): void => {
      void measureNow().then((rect) => {
        if (rect !== null && (rect.width > 0 || rect.height > 0)) {
          measured = true;
          placeNow(rect);
        }
      });
    };
    again();
    const fallback = setTimeout(() => {
      if (!measured) {
        placeNow(NO_PLACE);
      }
    }, MEASURE_WAIT_MS);
    const settle = setInterval(again, SETTLE_EVERY_MS);
    const settled = setTimeout(() => {
      clearInterval(settle);
    }, SETTLE_MS);
    return (): void => {
      clearTimeout(fallback);
      clearInterval(settle);
      clearTimeout(settled);
    };
  }, [key, found, moved]);
}

// The step whose anchor was not found in time.
function useGivenUp(key: string | null, found: boolean, wait: number): string | null {
  const [givenUp, setGivenUp] = useState<string | null>(null);
  useEffect((): (() => void) | void => {
    if (key === null || found) {
      return;
    }
    const timer = setTimeout(() => {
      setGivenUp(key);
    }, wait);
    return (): void => {
      clearTimeout(timer);
    };
  }, [key, found, wait]);
  return givenUp;
}

// Finds the running step's anchor and its place in the layer, measuring again while it settles. Until the new step's
// place is known, the last step's stays: the hole slides from it.
export function usePlaced<T>(
  target: PlacedTarget<T> | null,
  anchors: Anchors | null,
  origin: Rect,
  // How long the step waits for its anchor before its bubble shows alone.
  wait = ANCHOR_WAIT_MS,
): { placed: Placed<T> | null; waiting: boolean } {
  const [placed, setPlaced] = useState<Placed<T> | null>(null);
  const key = target?.key ?? null;
  const found = target !== null && anchors !== null && anchors.names.has(target.anchor);
  const givenUp = useGivenUp(key, found, wait);
  const measure = (): Promise<Rect | null> =>
    target === null || anchors === null ? Promise.resolve(null) : anchors.measure(target.anchor);
  const place = (rect: Rect): void => {
    if (target === null) {
      return;
    }
    const hole = padded({ ...rect, x: rect.x - origin.x, y: rect.y - origin.y }, target.anchor);
    setPlaced((now) =>
      now !== null && now.key === target.key && sameRect(now.hole, hole)
        ? now
        : { key: target.key, item: target.item, hole },
    );
  };
  useMeasuring(key, found, anchors?.moved ?? 0, measure, place);
  if (target !== null && !found && givenUp === target.key) {
    return { placed: { key: target.key, item: target.item, hole: null }, waiting: false };
  }
  return { placed, waiting: placed === null || placed.key !== key };
}
