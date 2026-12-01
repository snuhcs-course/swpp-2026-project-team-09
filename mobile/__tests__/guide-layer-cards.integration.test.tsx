/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { pass, screen } from './support/app';
import { button, findButton, LAYERS } from './support/lists';
import { givePhone, ON_CAMPUS } from './support/main';
import { zoomIn } from './support/markers';
import { startFresh } from './support/mocks';
import { apiClient } from '@/api/client';
import { GUIDE_TILE_ON, openAsFreshman, pressAndWait, TO_LIST } from './support/tutorial';

// The 새내기 가이드's layer on the everyday map (the user's decision of 2026-12-01, P06 ticket 172): while it is on,
// each item stands at its first place as a mark in the guide's rose, and a press opens its card: "새내기 가이드 ·
// <분류>", its title, its place line with "길찾기 ›", and [자세히 보기 | 퀘스트에 넣기], then 일정 보기 once added.
// 자세히 보기 and 일정 보기 open its scene. Against the mocks.

jest.mock('expo-location');
jest.mock('expo-web-browser', () => ({ openBrowserAsync: jest.fn(() => Promise.resolve({ type: 'opened' })) }));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

jest.setTimeout(150000);

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

const LOST = '새내기 가이드 · 생활 · 분실물센터 위치 알아두기';

describe("the guide's layer on the everyday map", () => {
  it('marks an item at its place, whose card opens its scene from 자세히 보기', async () => {
    const user = await openAsFreshman();
    // Marks that overlap at the whole campus merge (#938's one rule): at the "names" level each stands apart.
    await zoomIn(user, 3);

    await pressAndWait(user, LOST);

    expect(screen.getByText('분실물센터 위치 알아두기')).toBeVisible();
    expect(screen.getByText('새내기 가이드 · 생활')).toBeVisible();
    expect(screen.getByTestId('route-link')).toBeVisible();
    expect(button('자세히 보기')).toBeVisible();
    expect(button('퀘스트에 넣기')).toBeVisible();

    await pressAndWait(user, '자세히 보기');

    expect(button(TO_LIST)).toBeVisible();
  });

  it('turns 퀘스트에 넣기 into 일정 보기 once the item is added', async () => {
    const user = await openAsFreshman();
    // Marks that overlap at the whole campus merge (#938's one rule): at the "names" level each stands apart.
    await zoomIn(user, 3);
    await pressAndWait(user, LOST);

    await pressAndWait(user, '퀘스트에 넣기');
    await pass(500);

    expect(button('일정 보기')).toBeVisible();
    expect(findButton('퀘스트에 넣기')).toBeNull();
  });

  it('takes its marks off when the layer is turned off', async () => {
    const user = await openAsFreshman();
    // Marks that overlap at the whole campus merge (#938's one rule): at the "names" level each stands apart.
    await zoomIn(user, 3);
    expect(screen.getByRole('button', { name: LOST })).toBeOnTheScreen();

    await pressAndWait(user, LAYERS);
    await user.press(screen.getByRole('togglebutton', { name: GUIDE_TILE_ON }));
    await pass(500);

    expect(screen.queryByRole('button', { name: LOST })).toBeNull();
  });
});

function holding(extra: { takenAlone: boolean }): void {
  const listed = apiClient.listQuests.bind(apiClient);
  jest.spyOn(apiClient, 'listQuests').mockImplementation(async () => {
    const quests = await listed();
    const [first] = quests;
    return first === undefined
      ? quests
      : [
          ...quests,
          { ...first, id: 'held', title: '분실물센터 위치 알아두기', globalEvent: null, classQuest: false, ...extra },
        ];
  });
}

describe('an item the User already holds', () => {
  // The user's phone (2026-12-01): the same item was made a Quest three times, as "added" lasted only while the app
  // ran. An item the User holds as a Quest of its own says 일정 보기 from the start, after a restart too.
  it('says 일정 보기 for an item the User already holds, from the start', async () => {
    holding({ takenAlone: true });
    const user = await openAsFreshman();
    await zoomIn(user, 3);

    await pressAndWait(user, LOST);

    expect(button('일정 보기')).toBeVisible();
    expect(findButton('퀘스트에 넣기')).toBeNull();
  });

  // #970's review: a Friend invited to the Quest makes it no longer taken alone (`taken-alone.ts`); it is still held.
  it('says 일정 보기 for a held item to which the User invited a Friend', async () => {
    holding({ takenAlone: false });
    const user = await openAsFreshman();
    await zoomIn(user, 3);

    await pressAndWait(user, LOST);

    expect(button('일정 보기')).toBeVisible();
    expect(findButton('퀘스트에 넣기')).toBeNull();
  });
});
