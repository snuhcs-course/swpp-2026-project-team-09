/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { space } from '@/design-system';
import { CREDIT_ROOM } from '@/map';
import { LAYERS_BUTTON, mapInset, type Room } from './main/layout';
import { tabBarHeight } from './shell/layout';

// Where a screen has the notice stand, so that it covers nothing:
// - `tab`: the tabs other than 지도, 16 above the tab bar;
// - `footer`: a screen with a footer `height` over the phone's own bar, 24 above it;
// - `map`: the main map, just above the map's credit line, wherever the map's inset puts it (`mapInset`): over what
//   stands at the left above the AI input, over an open card, or over the answer sheet's top while it is framed.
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
  const over = mapInset(at.room).bottom + CREDIT_ROOM + OVER_CREDIT;
  // While the answer is framed the navigation gives way and the stage reaches the screen's bottom.
  if (at.room.answerHeight !== null) {
    return { bottom: over - inset, side: space[4] };
  }
  return { bottom: nav + over, side: at.room.cardHeight === null ? CLEAR_OF_RIGHT_CONTROLS : space[4] };
}
