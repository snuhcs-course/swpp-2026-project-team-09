/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { space } from '@/design-system';
import { CREDIT_ROOM } from '@/map';
import { aiInputTop, LAYERS_BUTTON, mapInset, type Room } from './main/layout';
import { tabBarHeight } from './shell/layout';

// Where a screen has the notice stand: at the bottom, just above the bar there, never over the middle of a sheet
// (P06 ticket 173). The keyboard, while it is up, lifts it (`ToastProvider`).
// - `tab`: the tabs other than 지도, 16 above the tab bar;
// - `footer`: a screen with a footer `height` over the phone's own bar, 24 above it;
// - `map`: the main map, just above the map's credit line, wherever the map's inset puts it (`mapInset`): over what
//   stands at the bottom left above the AI input, or over an open card, so that it never lies over a button there;
//   while the answer is framed, 16 above the AI input at the screen's bottom.
export type NoticeAt = { kind: 'tab' } | { kind: 'footer'; height: number } | { kind: 'map'; room: Room };

// Between the credit's line and the notice.
const OVER_CREDIT = space[2];

// While no card is open the 편의기능 button and the zoom control stand at the right, level with the notice; it keeps
// that far from both sides, so that its words stay in the middle.
const CLEAR_OF_RIGHT_CONTROLS = LAYERS_BUTTON.right + LAYERS_BUTTON.size + space[2];

// The notice's bottom over the phone's own bar, `inset` high, and its distance from each side.
export function noticePlace(at: NoticeAt, inset: number): { bottom: number; side: number } {
  const nav = tabBarHeight(inset) - inset;
  if (at.kind === 'tab') {
    return { bottom: nav + space[4], side: space[4] };
  }
  if (at.kind === 'footer') {
    return { bottom: at.height + space[6], side: space[4] };
  }
  // While the answer is framed the navigation gives way and the stage reaches the screen's bottom: the notice stands
  // 16 above the AI input there, however high the sheet is.
  if (at.room.answerHeight !== null) {
    return { bottom: aiInputTop(at.room) + space[4] - inset, side: space[4] };
  }
  const over = mapInset(at.room).bottom + CREDIT_ROOM + OVER_CREDIT;
  return { bottom: nav + over, side: at.room.cardHeight === null ? CLEAR_OF_RIGHT_CONTROLS : space[4] };
}
