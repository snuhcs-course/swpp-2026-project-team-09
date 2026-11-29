/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type RefObject, useRef } from 'react';
import type { LayoutChangeEvent, ScrollView, View } from 'react-native';
import { space } from '@/design-system';
import type { FormAt } from './use-form-state';

// The form page's scrolls (moved out of `party-form-screen.tsx` for its length).

// Scrolls the page to the first required field left empty, a little above it.
export function scrollTo(scroll: ScrollView | null, body: View | null, field: View | null | undefined): void {
  if (scroll === null || body === null || field === null || field === undefined) {
    return;
  }
  field.measureLayout(
    body,
    (_x, y) => {
      scroll.scrollTo({ y: Math.max(y - space[4], 0) });
    },
    () => {
      // The field is not on the page.
    },
  );
}

// An edit opened at '파티 설정' (the room's "파티 설정 ›", P06 ticket 90): scrolled there once, as it is first laid out.
export function useOpenAtSettings(
  at: FormAt | undefined,
  scroll: RefObject<ScrollView | null>,
): (event: LayoutChangeEvent) => void {
  const done = useRef(false);
  return (event) => {
    if (at === 'settings' && !done.current) {
      done.current = true;
      scroll.current?.scrollTo({ y: Math.max(event.nativeEvent.layout.y - space[4], 0), animated: false });
    }
  };
}
