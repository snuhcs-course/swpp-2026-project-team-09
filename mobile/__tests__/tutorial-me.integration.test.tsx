/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { within } from '@testing-library/react-native';
import { pass, screen } from './support/app';
import { AI_INPUT, button, findButton } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { answered, startFresh } from './support/mocks';
import { HIDE_PILL, LIST, openAsFreshman, PILL, pressAndWait, rowName, TO_LIST, type User } from './support/tutorial';
import { apiClient } from '@/api/client';
import { ApiError } from '@/api/errors';

// The 새내기 가이드 row of 내 정보 (P06 ticket 76), against the mocks: there for every User, and its 보기 goes to the map and
// opens the list.

// The row's name: the whole row is pressed, as 내 정보's other rows are (P06 ticket 94).
const SEE = '새내기 가이드';
const OLD_LINE = '학교생활에 필요한 정보를 모았어요';

jest.mock('expo-location');
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function toMe(user: User): Promise<void> {
  await user.press(screen.getByRole('tab', { name: '내 정보' }));
  await pass(500);
}

describe('the row', () => {
  it('is there for a User who is not offered the guide, one row like the others: its name and ›', async () => {
    const user = await openMain();
    expect(findButton(PILL)).toBeNull();

    await toMe(user);

    expect(button(SEE)).toBeVisible();
    // The user's phone check of 2026-11-30: no 보기 button and no second line.
    expect(findButton('새내기 가이드 보기')).toBeNull();
    expect(screen.queryByText(OLD_LINE)).toBeNull();
    expect(screen.queryByText(/진행하기|그만하기|끄기|완료/u)).toBeNull();
  });

  // #854's review: 보기 put the pill on the map of a User the guide was never offered to.
  it("opens the list for a User who is not offered the guide, and puts no pill on that User's map", async () => {
    const enable = jest.spyOn(apiClient, 'enableTutorial');
    const user = await openMain();
    await toMe(user);
    await pressAndWait(user, SEE);

    expect(screen.getByLabelText(LIST)).toBeVisible();
    expect(enable).not.toHaveBeenCalled();
  });

  it("stays once the map's pill is hidden, and 보기 opens the list and brings the pill back", async () => {
    const user = await openAsFreshman();
    await pressAndWait(user, HIDE_PILL);
    await toMe(user);

    await pressAndWait(user, SEE);

    expect(within(screen.getByLabelText(LIST)).getByRole('button', { name: '생활' })).toBeSelected();
    await user.press(within(screen.getByLabelText(LIST)).getByRole('button', { name: '닫기' }));
    expect(screen.getByLabelText(AI_INPUT)).toBeVisible();
    // ✕ only put the pill away: 보기 brings it back, on the account (the user's choice of 2026-11-30, P06 ticket 94).
    expect(button(PILL)).toBeVisible();
    expect((await answered(apiClient.getTutorial())).state).toBe('available');
  });
});

function failingRead(): jest.SpyInstance {
  return jest.spyOn(apiClient, 'getTutorial').mockRejectedValue(new ApiError(503, 'DOWN'));
}

// The first read failed and nothing read it again (PR 821's review).
describe('after a first read that failed', () => {
  it('opening 내 정보 reads it again, and the pill comes', async () => {
    const read = failingRead();
    const user = await openAsFreshman();
    await pass(20000);
    expect(findButton(PILL)).toBeNull();
    read.mockRestore();

    await toMe(user);
    await user.press(screen.getByRole('tab', { name: '지도' }));
    await pass(500);

    expect(button(PILL)).toBeVisible();
  });

  it('보기 reads it again, without showing the old failure', async () => {
    const read = failingRead();
    const user = await openMain();
    await toMe(user);
    await pass(20000);
    read.mockRestore();

    await pressAndWait(user, SEE);

    expect(screen.queryByText('불러오지 못했어요')).toBeNull();
    expect(button(rowName('s-card'))).toBeVisible();
  });
});

describe('보기', () => {
  it('opens the list again each time it is pressed, and a guide opens from it', async () => {
    const user = await openMain();
    await toMe(user);
    await pressAndWait(user, SEE);
    await user.press(within(screen.getByLabelText(LIST)).getByRole('button', { name: '닫기' }));
    await toMe(user);

    await pressAndWait(user, SEE);
    await pressAndWait(user, rowName('s-card'));

    expect(button(TO_LIST)).toBeVisible();
  });

  it('says that the content did not come, and reads it again', async () => {
    const read = failingRead();
    const user = await openMain();
    await toMe(user);
    await pressAndWait(user, SEE);
    await pass(20000);
    expect(within(screen.getByLabelText(LIST)).getByText('불러오지 못했어요')).toBeVisible();
    read.mockRestore();

    await pressAndWait(user, '다시 시도');

    expect(button(rowName('s-card'))).toBeVisible();
  });
});
