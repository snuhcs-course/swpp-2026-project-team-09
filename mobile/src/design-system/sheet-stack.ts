/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { createContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';

// The open bottom sheets, in the order they opened (P06-201). A sheet opened over another covers it: the one under
// stays open with its content and scroll, draws nothing and takes no back, and shows again as it was once the one over
// it closes. A sheet drawn inside another's content, such as the event's detail opened from a 모집글's step, belongs
// to that sheet and covers nothing of it.

interface Entry {
  id: string;
  // The sheets whose content holds this one, outermost first.
  holders: readonly string[];
  // Shown but for another sheet over it.
  shown: { current: boolean };
}

const stack: Entry[] = [];
const watchers = new Set<() => void>();

function changed(): void {
  for (const watcher of watchers) {
    watcher();
  }
}

function watch(watcher: () => void): () => void {
  watchers.add(watcher);
  return (): void => {
    watchers.delete(watcher);
  };
}

// Whether a sheet opened after `id` covers it, and whether `id` opened over a sheet still shown.
function placeOf(id: string): { covered: boolean; over: boolean } {
  const at = stack.findIndex((entry) => entry.id === id);
  if (at < 0) {
    return { covered: false, over: false };
  }
  const { holders } = stack[at];
  const covered = stack.slice(at + 1).some((later) => !later.holders.includes(id));
  const over = stack.slice(0, at).some((earlier) => earlier.shown.current && !holders.includes(earlier.id));
  return { covered, over };
}

// The sheets whose content a sheet stands in, for the sheets it opens.
export const SheetHolders = createContext<readonly string[]>([]);

const PLACES = ['none', 'covered', 'over', 'both'] as const;

let made = 0;

// A sheet's own id, which no other sheet ever had, unlike `useId`'s, which a later root may give again.
export function useSheetId(): string {
  const [id] = useState(() => {
    made += 1;
    return `sheet-${String(made)}`;
  });
  return id;
}

// Where an open sheet stands among the others. `shown`: whether it would be drawn but for a sheet over it.
export function useSheetPlace(
  id: string,
  holders: readonly string[],
  open: boolean,
  shown: boolean,
): { covered: boolean; over: boolean } {
  const shownNow = useRef(shown);
  useEffect(() => {
    if (shownNow.current !== shown) {
      shownNow.current = shown;
      changed();
    }
  }, [shown]);
  useEffect(() => {
    if (!open) {
      return (): void => {
        // Not in the stack.
      };
    }
    const entry: Entry = { id, holders, shown: shownNow };
    stack.push(entry);
    changed();
    return (): void => {
      stack.splice(stack.indexOf(entry), 1);
      changed();
    };
  }, [open, id, holders]);
  const place = useSyncExternalStore(watch, () => {
    const { covered, over } = placeOf(id);
    return PLACES[(covered ? 1 : 0) + (over ? 2 : 0)];
  });
  return { covered: place === 'covered' || place === 'both', over: place === 'over' || place === 'both' };
}
