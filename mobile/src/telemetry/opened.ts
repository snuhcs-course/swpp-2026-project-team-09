/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 ******************************************************************************/

import { useEffect } from 'react';
import { type AssistantOpenedHow, GUIDE_KEYS, type GuideKey, type OnboardingStep, scrubbedRoute } from './events';
import { track } from './usage';

// What a sheet or panel that is no route sends as it opens (P08 ticket 18): once per opening.

// The four sheets, by the tab's route and the sheet's word.
export type SheetRoute = '/events/event-sheet' | '/events/recruiting-sheet' | '/party/join-sheet' | '/party/post-sheet';

// A sheet opened: a `screen_viewed` with its own route. The crash reports' breadcrumb is left as it is.
export function noteSheet(route: SheetRoute): void {
  track('screen_viewed', { route: scrubbedRoute(route) });
}

// Sends `send` each time `open` turns true.
export function useOpened(open: boolean, send: () => void): void {
  useEffect(() => {
    if (open) {
      try {
        send();
      } catch {
        // The screen opens whatever PostHog does.
      }
    }
    // `send` is the caller's fixed event; only an opening sends it.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
}

// The Assistant opened, at most once per opening: its input took the focus, or the bar's middle raised it.
export function noteAssistantOpened(how: AssistantOpenedHow): void {
  track('assistant_opened', { how });
}

// A set-up step left: finished, or skipped.
export function noteOnboardingStep(step: OnboardingStep, skipped: boolean): void {
  track('onboarding_step', { step, skipped });
}

function isGuideKey(key: string): key is GuideKey {
  return (GUIDE_KEYS as readonly string[]).includes(key);
}

// The 새내기 가이드's list, or one of its 12 guides by its key, shown. A key not among the 12 sends nothing.
export function noteGuide(guide: string): void {
  if (guide === 'list' || isGuideKey(guide)) {
    track('guide_viewed', { guide });
  }
}
