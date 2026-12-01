/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { CREDIT_ROOM } from '@/map';
import { CARD, LAYERS_BUTTON, type Room } from '@/screens/main/layout';
import { noticePlace } from '@/screens/notice-place';
import { tabBarHeight } from '@/screens/shell/layout';

const INSET = 34;
// What the navigation takes over the phone's own bar.
const NAV = tabBarHeight(INSET) - INSET;
// The AI input's top over the navigation, where the credit stands while nothing stands at the left.
const AI_TOP = 62;
// Between the credit's line and the notice over an open card.
const CLEAR = 8;

const MAP: Room = {
  stage: { width: 390, height: 700 },
  cardHeight: null,
  answerHeight: null,
  tutorialStart: false,
  interestsHint: false,
};

describe('Where a notice stands: at the bottom, over no button', () => {
  it('stands 16 above the tab bar on the other tabs', () => {
    expect(noticePlace({ kind: 'tab' }, INSET)).toEqual({ bottom: NAV + 16, side: 16 });
  });

  it('stands 24 above a footer', () => {
    expect(noticePlace({ kind: 'footer', height: 65 }, INSET)).toEqual({ bottom: 65 + 24, side: 16 });
  });

  it("stands just above the map's credit line, clear of the 편의기능 button and the zoom control at the right", () => {
    expect(noticePlace({ kind: 'map', room: MAP }, INSET)).toEqual({
      bottom: NAV + AI_TOP + CREDIT_ROOM + CLEAR,
      side: LAYERS_BUTTON.right + LAYERS_BUTTON.size + 8,
    });
  });

  it('climbs with what stands at the left, the credit standing over it, so that it covers no button there', () => {
    const guide = noticePlace({ kind: 'map', room: { ...MAP, tutorialStart: true } }, INSET);

    // The guide's pill, 44 high in the row's place, 78 over the navigation.
    expect(guide.bottom).toBe(NAV + 78 + 44 + CREDIT_ROOM + CLEAR);
  });

  it('stands above an open card and the credit on it', () => {
    expect(noticePlace({ kind: 'map', room: { ...MAP, cardHeight: 200 } }, INSET)).toEqual({
      bottom: NAV + CARD.bottom + 200 + CREDIT_ROOM + CLEAR,
      side: 16,
    });
  });

  it("stands 16 above the AI input at the screen's bottom while the answer is framed, however high its sheet is (P06 ticket 173)", () => {
    const low = noticePlace({ kind: 'map', room: { ...MAP, answerHeight: 300 } }, INSET);
    const high = noticePlace({ kind: 'map', room: { ...MAP, answerHeight: 600 } }, INSET);

    expect(low).toEqual({ bottom: AI_TOP - INSET + 16, side: 16 });
    expect(high).toEqual(low);
  });
});
