/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, within } from '@testing-library/react-native';
import { router } from 'expo-router';
import { mockClient } from '@/api/mock/client';
import { QUESTS } from '@/api/mock/data/quests';
import type { Quest } from '@/api/types';
import { pass, screen, shownAddress } from './support/app';
import { FULL_SCREEN } from './support/lists';
import { givePhone, ON_CAMPUS, openMain } from './support/main';
import { startFresh } from './support/mocks';

// The Quest list's circle of done, its 혼자 chip and its 퀘스트 만들기, and 완료 on a Quest's map card, against the mocks
// (P06 ticket 190).

jest.mock('expo-location');
// As on Android, where nothing blurs the map: the list on glass is the `screen` level's white.
jest.mock('expo-glass-effect', () => ({
  isLiquidGlassAvailable: (): boolean => false,
  isGlassEffectAPIAvailable: (): boolean => false,
  GlassView: (): null => null,
}));
jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

const CLASS = '강의 · 자료구조 · 301동 118호 · 14:00';
const DINNER = '비공개 파티 · 김민준 · 저녁 약속 · 학생회관 (63동) · 20:10';

beforeEach(async () => {
  jest.useFakeTimers();
  await startFresh();
  givePhone({ permission: 'granted', position: ON_CAMPUS });
});

afterEach(() => {
  jest.restoreAllMocks();
  jest.useRealTimers();
});

async function openQuests(): Promise<Awaited<ReturnType<typeof openMain>>> {
  const user = await openMain();
  await user.press(screen.getByRole('button', { name: FULL_SCREEN }));
  await pass(0);
  return user;
}

// A Quest the User holds alone, as "여기로" makes one: no 파티 (P06 ticket 190).
function aloneWalk(): Quest {
  const dinner = QUESTS.find(({ id }) => id === 'q-dinner');
  if (dinner === undefined) {
    throw new Error('the mock has no 저녁 약속');
  }
  return { ...dinner, id: 'q-walk', title: '도서관 책 반납', takenAlone: true, joinPolicy: 'closed' };
}

const DINNER_DONE = '저녁 약속 완료';

function circle(name = DINNER_DONE): ReturnType<typeof screen.getByRole> {
  return screen.getByRole('checkbox', { name });
}

// The user, 2026-12-02 (P06 ticket 190): a circle at a row's end marks the whole Quest done; the row folds into 완료.
describe('the circle of done on the Quest list', () => {
  it('fills at once and dims the row, then after 0.7 s sends the mark and folds the row into 완료 · 1', async () => {
    const mark = jest.spyOn(mockClient, 'markQuestDone');
    const user = await openQuests();

    await user.press(circle());
    expect(circle()).toBeChecked();
    expect(screen.getByRole('button', { name: DINNER })).toBeVisible();
    expect(mark).not.toHaveBeenCalled();

    await pass(700);
    expect(mark).toHaveBeenCalledWith('q-dinner');
    expect(screen.queryByRole('button', { name: DINNER })).toBeNull();
    expect(screen.getByRole('header', { name: '퀘스트 2' })).toBeVisible();
    expect(screen.getByRole('button', { name: '전체 2' })).toBeVisible();
    expect(screen.getByRole('button', { name: '파티 1' })).toBeVisible();

    await user.press(screen.getByRole('button', { name: '완료 · 1' }));
    expect(screen.getByRole('button', { name: DINNER })).toBeVisible();
    expect(circle()).toBeChecked();
  });

  it('is taken back by a second press within 0.7 s, and nothing is sent', async () => {
    const mark = jest.spyOn(mockClient, 'markQuestDone');
    const user = await openQuests();

    await user.press(circle());
    await pass(300);
    await user.press(circle());
    await pass(1000);

    expect(mark).not.toHaveBeenCalled();
    expect(circle()).not.toBeChecked();
    expect(screen.queryByRole('button', { name: /^완료 · /u })).toBeNull();
  });
});

describe('the ✓ of a Quest in 완료, and a refused mark', () => {
  it('is undone by a press on the ✓ in 완료, which brings the row back', async () => {
    jest
      .spyOn(mockClient, 'listQuests')
      .mockResolvedValue(QUESTS.map((quest) => (quest.id === 'q-dinner' ? { ...quest, done: true } : quest)));
    const unmark = jest.spyOn(mockClient, 'unmarkQuestDone');
    const user = await openQuests();
    expect(screen.getByRole('header', { name: '퀘스트 2' })).toBeVisible();

    await user.press(screen.getByRole('button', { name: '완료 · 1' }));
    await user.press(circle());
    expect(circle()).not.toBeChecked();
    await pass(700);

    expect(unmark).toHaveBeenCalledWith('q-dinner');
    expect(screen.queryByRole('button', { name: /^완료 · /u })).toBeNull();
    expect(screen.getByRole('header', { name: '퀘스트 3' })).toBeVisible();
  });

  it('opens the row again in place when the main server refuses, and says so', async () => {
    jest.spyOn(mockClient, 'markQuestDone').mockRejectedValue(new Error('down'));
    const user = await openQuests();

    await user.press(circle());
    await pass(700);
    await pass(500);

    expect(screen.getByRole('button', { name: DINNER })).toBeVisible();
    expect(circle()).not.toBeChecked();
    expect(screen.getByText('요청하지 못했어요. 다시 시도해 주세요')).toBeVisible();
  });

  it('is not on a class, whose time keeps its column', async () => {
    await openQuests();

    const row = within(screen.getByRole('button', { name: CLASS }));
    expect(row.queryByRole('checkbox')).toBeNull();
    expect(row.getByTestId('done-circle-room')).toBeOnTheScreen();
    expect(row.getByText('14:00')).toBeVisible();
  });
});

describe('a Quest taken alone on the Quest list', () => {
  beforeEach(() => {
    jest.spyOn(mockClient, 'listQuests').mockResolvedValue([...QUESTS, aloneWalk()]);
  });

  it('has a flag in its round, not the lock, and its own chip 혼자 after 강의 and 파티', async () => {
    const user = await openQuests();

    const row = screen.getByRole('button', { name: /^혼자 · 도서관 책 반납/u });
    expect(within(row).getByLabelText('혼자')).toBeVisible();
    expect(within(row).queryByLabelText('비공개')).toBeNull();
    for (const chip of ['전체 4', '강의 1', '파티 2', '혼자 1']) {
      expect(screen.getByRole('button', { name: chip })).toBeVisible();
    }

    await user.press(screen.getByRole('button', { name: '혼자 1' }));
    expect(screen.getByRole('button', { name: /^혼자 · 도서관 책 반납/u })).toBeVisible();
    expect(screen.queryByRole('button', { name: DINNER })).toBeNull();
  });
});

describe("the Quest list's footer", () => {
  // The user, 2026-12-02 (P06 ticket 190): the 파티 tab's form, started as a Quest taken alone, and back to the list.
  it('opens the form as a Quest taken alone, 비공개 for one, and comes back to the list with the new row', async () => {
    const user = await openQuests();

    await user.press(screen.getByRole('button', { name: '퀘스트 만들기' }));
    await pass(500);
    expect(screen.getByRole('header', { name: '퀘스트 만들기' })).toBeVisible();
    expect(screen.getByRole('radio', { name: '비공개' })).toBeChecked();
    expect(screen.getByText('1명')).toBeVisible();
    await user.type(screen.getByLabelText('제목'), '도서관 책 반납');
    await user.press(screen.getByRole('button', { name: '퀘스트 만들기' }));
    await pass(1000);

    expect(shownAddress()).toBe('/quests');
    expect(screen.getByRole('button', { name: /^혼자 · 도서관 책 반납/u })).toBeVisible();
  });
});

// "완료" on the map card of a Quest of the User's own (P06 ticket 190): the card closes and the Quest leaves the map.
describe('a Quest marked done, on the map', () => {
  it("is marked by its card's 완료, left of 퀘스트 보기, which closes the card and takes it off the map's list", async () => {
    const mark = jest.spyOn(mockClient, 'markQuestDone');
    const user = await openMain();
    await act(() => {
      router.setParams({ card: 'party:q-dinner' });
    });
    await pass(500);
    const card = within(screen.getByTestId('map-card'));
    expect(card.getByRole('button', { name: '퀘스트 보기' })).toBeVisible();

    await user.press(card.getByRole('button', { name: '완료' }));
    await pass(500);

    expect(mark).toHaveBeenCalledWith('q-dinner');
    expect(screen.queryByTestId('map-card')).toBeNull();
    expect(within(screen.getByTestId('quest-list')).queryByText('저녁 약속')).toBeNull();
    expect(screen.getByTestId('quest-count')).toHaveTextContent('2');
  });
});

// The user, 2026-12-02 (P06 ticket 190): a Quest whose time ended today is in 완료 too, with the same ✓, which does
// nothing on a press; the Leader's mark is for every Holder and only the Leader takes it back.
function questsWith(id: string, change: (quest: Quest) => Quest): void {
  jest
    .spyOn(mockClient, 'listQuests')
    .mockResolvedValue(QUESTS.map((quest) => (quest.id === id ? change(quest) : quest)));
}

const CAREER_DONE = 'AI 커리어 설명회 완료';

describe('a ✓ in 완료 nobody here may take back', () => {
  it('is on a Quest that ended by time today, which counts no more and does nothing on a press', async () => {
    questsWith('q-dinner', (quest) => ({
      ...quest,
      subQuests: quest.subQuests.map((step) => ({ ...step, ended: true })),
    }));
    const unmark = jest.spyOn(mockClient, 'unmarkQuestDone');
    const user = await openQuests();
    expect(screen.getByRole('header', { name: '퀘스트 2' })).toBeVisible();

    await user.press(screen.getByRole('button', { name: '완료 · 1' }));
    expect(circle()).toBeChecked();
    await user.press(circle());
    await pass(1000);

    expect(unmark).not.toHaveBeenCalled();
    expect(circle()).toBeChecked();
    expect(screen.getByRole('header', { name: '퀘스트 2' })).toBeVisible();
  });

  it("is a member's ✓ of the Leader's mark for everyone, which does nothing on a press", async () => {
    questsWith('q-ai', (quest) => ({ ...quest, done: true, doneForAll: true }));
    const unmark = jest.spyOn(mockClient, 'unmarkQuestDone');
    const user = await openQuests();

    await user.press(screen.getByRole('button', { name: '완료 · 1' }));
    await user.press(circle(CAREER_DONE));
    await pass(1000);

    expect(unmark).not.toHaveBeenCalled();
    expect(circle(CAREER_DONE)).toBeChecked();
    expect(screen.getByRole('header', { name: '퀘스트 2' })).toBeVisible();
  });
});

describe("the Leader's ✓ of the mark for everyone", () => {
  it('is taken back by the Leader, for everyone', async () => {
    questsWith('q-dinner', (quest) => ({ ...quest, done: true, doneForAll: true }));
    const unmark = jest.spyOn(mockClient, 'unmarkQuestDone');
    const user = await openQuests();

    await user.press(screen.getByRole('button', { name: '완료 · 1' }));
    await user.press(circle());
    await pass(700);

    expect(unmark).toHaveBeenCalledWith('q-dinner');
  });
});
