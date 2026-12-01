/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useEffect, useRef, useSyncExternalStore } from 'react';
import { BackHandler } from 'react-native';
import { useScreenInFront } from './use-screen-in-front';

// What a swipe from the left edge closes, the latest to open last, each with whether it lets the swipe through now
// (`paused`), and who watches it.
const edgeClosers: { closing: () => void; paused: { current: boolean } }[] = [];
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

function latestCloser(): (() => void) | null {
  return edgeClosers.findLast(({ paused }) => !paused.current)?.closing ?? null;
}

// How Android's back button closes what leaves the screen behind it in view: an open card on the map, a side panel
// or a bottom sheet. While `open`, the press closes it and goes no further; the latest to open is closed first, and
// with nothing open the press goes on to the navigation. A part of a tab that stays mounted behind another passes
// `open` only while its tab is in front. A screen above the tabs is the stack's, and a Dialog is closed by its Modal.
// A swipe from the left edge closes it too, as the press does, unless `edge` is false: what lies on the map without
// covering its edge, which the map's own drags need. While `paused`, as a sheet another screen stands over, it keeps its
// place among the listeners but lets the press and the swipe through: registered again when it comes back, it would
// stand above a sheet opened meanwhile (PR 843's review).
export function useBackToClose(
  open: boolean,
  close: () => void,
  { edge = true, paused = false }: { edge?: boolean; paused?: boolean } = {},
): void {
  // The latest close, so that a caller giving a new one on each render keeps its place among the listeners: one added
  // again would stand above a sheet opened after it, and a back would close both (PR 782's review).
  const latest = useRef(close);
  // A screen pushed over this one, such as 퀘스트 수정 opened from 관련 행사 고르기, takes the press: what this one left
  // open under it waits until it is in front again (P06 ticket 180).
  const inFront = useScreenInFront();
  const held = paused || !inFront;
  const pausedNow = useRef(held);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    pausedNow.current = held;
    changed();
  }, [held]);
  useEffect(() => {
    const closing = (): void => {
      latest.current();
    };
    const back = open
      ? BackHandler.addEventListener('hardwareBackPress', () => {
          if (pausedNow.current) {
            return false;
          }
          closing();
          return true;
        })
      : null;
    const swiped = open && edge;
    const entry = { closing, paused: pausedNow };
    if (swiped) {
      edgeClosers.push(entry);
      changed();
    }
    return (): void => {
      back?.remove();
      if (swiped) {
        edgeClosers.splice(edgeClosers.lastIndexOf(entry), 1);
        changed();
      }
    };
  }, [open, edge]);
}

// What a swipe from the left edge closes now, the latest to open, or null with nothing open.
export function useEdgeCloser(): (() => void) | null {
  return useSyncExternalStore(watch, latestCloser);
}
