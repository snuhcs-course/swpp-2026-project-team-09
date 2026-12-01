/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-19  Opus 5.5   prompted by Jaehyun0320
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { size, space } from '@/design-system';

// The bottom navigation under the tabs, as the frames draw it: the bar's 64 and 16 under it, the room for the phone's
// own bar. It has no line on top but a shadow.
export const NAV_HEIGHT = size.bottomNav;

// Under the bar's items: the frame's 16, or the phone's own bar where that is higher.
export function navPaddingBottom(inset: number): number {
  return Math.max(space[4], inset);
}

// The navigation's whole height from the bottom of the screen, the phone's own bar with it: what lies under a tab.
export function tabBarHeight(inset: number): number {
  return NAV_HEIGHT + navPaddingBottom(inset);
}
