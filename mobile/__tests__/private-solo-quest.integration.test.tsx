/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { apiClient } from '@/api/client';
import { pass, screen, shownAddress } from './support/app';
import { givePhone, ON_CAMPUS } from './support/main';
import { startFresh } from './support/mocks';
import { openAt } from './support/party';
import { invite, pressTimes } from './support/party-form';
import { answer, toast } from './support/room';

// The user (2026-11-28): "왜 비공개로 하면 반드시 친구를 추가해야해? 비공개 솔로 퀘스트를 만들고 싶을 수도 있잖아." and
// "결국 퀘스트인데 혼자 하는 todo처럼 쓸 수도 있으니". Under 비공개 친구 초대 is not asked for; with nobody invited the
// form makes a Quest taken alone (P06 ticket 67), against the mocks.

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

// P06 ticket 74 (the user, 2026-11-29: 인원 vanished on 비공개): 인원 always shows. Under 비공개 it goes down to 1, and 1
// with nobody invited is a Quest taken alone.
describe('파티 만들기 under 비공개 with nobody invited', () => {
  it('keeps 인원, which goes down to 1, where the button says 퀘스트 만들기 and the rest keeps the 파티 words', async () => {
    const user = await openAt('/party-form');

    expect(screen.getByText('파티 설정')).toBeVisible();
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    expect(screen.getByRole('button', { name: '인원 늘리기' })).toBeVisible();
    expect(screen.getByText('4명')).toBeVisible();
    expect(screen.getByRole('button', { name: '파티 모집하기' })).toBeVisible();

    await pressTimes(user, '인원 줄이기', 3);

    expect(screen.getByText('1명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();
    expect(screen.getByRole('header', { name: '퀘스트 만들기' })).toBeVisible();
    // P06 ticket 180 (the user, 2026-12-02): the button says what it makes, a Quest taken alone; the rest stays.
    expect(screen.getByText('파티 설정')).toBeVisible();
    expect(screen.getByLabelText('본문')).toHaveProp('placeholder', '어떤 파티인지 소개해 주세요');
    // The preview's own grey words, drawn over the empty field, which the screen reader skips.
    expect(screen.getByText('어떤 파티인지 소개해 주세요', { includeHiddenElements: true })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: '친구 초대 고르기' })).toBeVisible();
    expect(screen.getByRole('button', { name: '퀘스트 만들기' })).toBeVisible();
    expect(screen.queryByRole('button', { name: '파티 모집하기' })).toBeNull();
    expect(screen.queryByText('퀘스트 설정')).toBeNull();
  });

  it('makes a Quest taken alone at 1, Closed and for one, says so, and opens its room', async () => {
    const making = jest.spyOn(apiClient, 'makeQuest');
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await pressTimes(user, '인원 줄이기', 3);
    await user.type(screen.getByLabelText('제목'), '혼자 시험 공부');

    await answer(user, '퀘스트 만들기');
    await pass(1000);

    expect(screen.queryByText('초대할 친구를 골라 주세요')).toBeNull();
    expect(making).toHaveBeenCalledWith(
      expect.objectContaining({ title: '혼자 시험 공부', takenAlone: true, capacity: 1, joinPolicy: 'closed' }),
      expect.any(String),
    );
    expect(toast()).toHaveTextContent('퀘스트를 만들었어요');
    // P06 ticket 180: a Quest taken alone is no 파티 and is not in 내 파티, so its room opens.
    expect(shownAddress()).toMatch(/^\/room\//u);
  });
});

describe('인원 1 as 공개 범위 changes', () => {
  // PR 820's review: 공개's 2 is a floor, not the User's 인원, so going back shows what the User set.
  it('shows 2 under 공개, and the User’s 1 again back under 비공개', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await pressTimes(user, '인원 줄이기', 3);

    await user.press(screen.getByRole('radio', { name: '공개' }));
    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '인원 줄이기' })).toBeDisabled();

    await user.press(screen.getByRole('radio', { name: '비공개' }));
    expect(screen.getByText('1명')).toBeVisible();
    expect(screen.getByRole('button', { name: '퀘스트 만들기' })).toBeVisible();
  });
});

// PR 826's review (TaeHyun79): under 공개 the places for Friends are counted from the 인원 shown, so a Friend chosen
// under 비공개 at 1 stays chosen when 공개 is chosen.
describe('a Friend chosen at 인원 1, then 공개', () => {
  it('stays chosen, in the 2 that 공개 shows', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await pressTimes(user, '인원 줄이기', 3);
    await invite(user, ['김민준']);
    expect(screen.getByText('2명')).toBeVisible();

    await user.press(screen.getByRole('radio', { name: '공개' }));

    expect(screen.getByText('2명')).toBeVisible();
    expect(screen.getByRole('button', { name: '친구 초대 김민준' })).toBeVisible();
  });
});

// PR 820's review: under 비공개 the Friends chosen raise 인원 past what it leaves, and unchoosing them gives it back.
describe('인원 under 비공개 as Friends are chosen', () => {
  it('rises to take more Friends than it leaves, and comes back to the User’s 1 as they are unchosen', async () => {
    const user = await openAt('/party-form');
    await user.press(screen.getByRole('radio', { name: '비공개' }));
    await pressTimes(user, '인원 줄이기', 3);

    await invite(user, ['김민준', '이서연']);
    expect(screen.getByText('3명')).toBeVisible();
    expect(screen.getByText('나와 초대한 친구를 포함해요')).toBeVisible();
    expect(screen.getByRole('button', { name: '파티 모집하기' })).toBeVisible();

    await user.press(screen.getByRole('button', { name: /^친구 초대 /u }));
    await user.press(screen.getByRole('checkbox', { name: '김민준' }));
    await user.press(screen.getByRole('checkbox', { name: '이서연' }));
    await user.press(screen.getByRole('button', { name: '완료' }));

    expect(screen.getByText('1명')).toBeVisible();
    expect(screen.getByRole('button', { name: '퀘스트 만들기' })).toBeVisible();
  });
});

describe('파티 만들기 under 비공개 with a Friend chosen', () => {
  it('is a 비공개 파티 as before: 인원 and 파티 만들기, and nothing taken alone', async () => {
    const making = jest.spyOn(apiClient, 'makeQuest');
    const user = await openAt('/party-form?friendId=f1');

    expect(screen.getByRole('button', { name: '인원 늘리기' })).toBeVisible();
    await user.type(screen.getByLabelText('제목'), '저녁 같이');
    await answer(user, '파티 모집하기');
    await pass(1000);

    expect(making).toHaveBeenCalledWith(expect.not.objectContaining({ takenAlone: true }), expect.any(String));
    expect(toast()).toHaveTextContent('파티를 모집했어요 · 1명에게 초대 요청');
  });
});
