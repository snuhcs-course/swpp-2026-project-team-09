/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { screen } from './support/app';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { FRIEND, press } from './support/markers';
import { startFresh, withoutInterestMarks } from './support/mocks';

// P06 ticket 81, the user (2026-11-29): "채팅칸을 내릴 때 부드럽게 카드도 내려올 수 있나?" With a card open on the everyday
// map, the bar's middle lowered the AI and its input slid away (A04 ticket 13), but the card stayed where it was, over
// an empty band. Now the card comes down by the input's own slide to 10 above the bar, the room it keeps above the
// input, and goes back up with it. Partitions: two card kinds; lowered and raised again. Expected values: how far the
// card stands below its place over the input, 62 (72 above the bar less 10).

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  withoutInterestMarks();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

// The Global Event "AI 커리어 설명회" stands at the very point of the class "자료구조", so one place pill is both, and a
// press on it opens the event's card (P06-177).
const EVENT_PLACE = '행사 1개 · 강의 1개 · 301동 대강당';

// The card's style while it stands `by` below its place over the input.
function down(by: number): { transform: { translateY: number }[] } {
  return { transform: [{ translateY: by }] };
}

describe('an open card with the AI lowered', () => {
  it.each([
    ['the Global Event', EVENT_PLACE],
    ['a Friend', FRIEND],
  ])("comes down to the bar with the AI's input, and goes back up when the AI is raised: %s", async (_kind, mark) => {
    const user = await openMain();
    await press(user, mark);
    expect(screen.getByTestId('map-card')).toHaveStyle(down(0));

    await user.press(screen.getByRole('tab', { name: /^지도/u }));
    expect(screen.getByTestId('map-card')).toHaveStyle(down(62));

    await user.press(screen.getByRole('tab', { name: /^지도/u }));
    expect(screen.getByTestId('map-card')).toHaveStyle(down(0));
  });
});
