/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { renderHook } from '@testing-library/react-native';
import { startFresh } from '../support/mocks';
import { freshWrapper, settle } from '../support/queries';
import { useFriends } from '@/features/friends/use-friends';
import { useMapCards } from '@/features/map/use-map-cards';
import { useQuestRows } from '@/features/quests/use-quest-rows';

// What a screen is told when it asks for data: the adapters' outputs, through TanStack Query, from the mocks.

let wrapper = freshWrapper();

beforeEach(async () => {
  jest.useFakeTimers();
  wrapper = freshWrapper();
  await startFresh();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('the friend list', () => {
  it('is loading, and then has a row for every Friend', async () => {
    const { result } = await renderHook(useFriends, { wrapper });
    expect(result.current.isPending).toBe(true);

    await settle();

    expect(result.current.data).toHaveLength(12);
    // P02 ticket 18 added `seen`, `friendId`, and `friendsSince`; the mock invents the last two.
    expect(result.current.data?.find(({ name }) => name === '김민준')).toEqual({
      id: 'f1',
      name: '김민준',
      department: '컴퓨터공학부',
      presence: 'on',
      line: '위치 켜짐',
      walk: '',
      photo: null,
      position: { latitude: 37.45952, longitude: 126.95209 },
      minutesOld: null,
      visible: true,
      level: 'exact',
      seen: 'exact',
      sharing: true,
      friendId: 'KM4J8QZA',
      friendsSince: '2026-10-03T14:05:00+09:00',
    });
  });

  it('shows a Friend whose location is off without a place and without a position', async () => {
    const { result } = await renderHook(useFriends, { wrapper });
    await settle();

    expect(result.current.data?.find(({ name }) => name === '서지우')).toMatchObject({
      presence: 'off',
      line: '위치 꺼짐',
      position: null,
    });
  });
});

describe('the friend list without an answer', () => {
  it('is told of a failure', async () => {
    process.env.EXPO_PUBLIC_MOCK_FAIL = 'listPositions';
    const { result } = await renderHook(useFriends, { wrapper });

    await settle();

    expect(result.current.isError).toBe(true);
    expect(result.current.data).toBeUndefined();
  });

  it('is empty for a User without Friends', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'listFriends';
    const { result } = await renderHook(useFriends, { wrapper });

    await settle();

    expect(result.current.data).toEqual([]);
  });
});

describe('the Quest list', () => {
  it("has today's class and the User's Parties, the earliest first, worded as the frame", async () => {
    const { result } = await renderHook(useQuestRows, { wrapper });

    await settle();

    expect(result.current.data).toMatchObject([
      {
        id: 'c1',
        kind: 'class',
        tone: 'class',
        joinPolicy: null,
        kicker: '다음 강의 · 23분 후',
        title: '자료구조',
        meta: '14:00 · 301동 118호',
        place: '301동 118호',
        position: { latitude: 37.45016, longitude: 126.95259 },
      },
      {
        id: 'q-ai',
        kind: 'party',
        tone: 'open',
        joinPolicy: 'open',
        kicker: '공개 파티 · 활성화 중',
        title: 'AI 커리어 설명회',
        meta: '17:40 · 301동 앞',
        place: '301동 앞',
        position: { latitude: 37.45091, longitude: 126.95289 },
      },
      {
        id: 'q-dinner',
        kind: 'party',
        tone: 'closed',
        joinPolicy: 'closed',
        kicker: '비공개 파티 · 김민준',
        title: '저녁 약속',
        meta: '20:10 · 학생회관 (63동)',
        place: '학생회관 (63동)',
        position: { latitude: 37.45907, longitude: 126.95023 },
      },
    ]);
  });
});

describe('the Quest list on the whole screen', () => {
  it("has the same rows with their kinds in the frame's words, their times and their days from today", async () => {
    const { result } = await renderHook(useQuestRows, { wrapper });

    await settle();

    expect(result.current.data?.map(({ label, time, daysAway, ended }) => ({ label, time, daysAway, ended }))).toEqual([
      { label: '강의', time: '14:00', daysAway: 0, ended: false },
      { label: '공개 파티', time: '17:40', daysAway: 0, ended: false },
      { label: '비공개 파티 · 김민준', time: '20:10', daysAway: 0, ended: false },
    ]);
  });
});

describe('the Quest list of a User in no Party', () => {
  it('is complete, and still says 활성화 중 for a Quest whose Party is switched on', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty';
    const { result } = await renderHook(useQuestRows, { wrapper });

    await settle();

    expect(result.current.isError).toBe(false);
    expect(result.current.data).toHaveLength(3);
    expect(result.current.data?.find(({ id }) => id === 'q-ai')).toMatchObject({ kicker: '공개 파티 · 활성화 중' });
  });
});

describe('the cards of the map', () => {
  // The class stands on the map with a card of its own (P06 ticket 177), after the Quests as toCards lists them.
  it('has a card for the Global Event, the Party, the Shared Quest, the class, each Friend on the map and the other member of the Party, in that order', async () => {
    const { result } = await renderHook(useMapCards, { wrapper });

    await settle();

    const cards = result.current.data ?? [];
    expect(cards.map(({ kind }) => kind)).toEqual([
      'global-event',
      'party',
      'shared-quest',
      'class',
      ...Array.from({ length: 10 }, () => 'friend'),
      'party-member',
    ]);
    expect(cards.find(({ id }) => id === 'event:e1')).toEqual({
      id: 'event:e1',
      kind: 'global-event',
      mark: { type: 'place', place: 'official', starred: true },
      // One Quest gathers for it: a pin shows a count from two on.
      marker: { name: '공식 행사 · AI 커리어 설명회', short: 'AI 커리어', count: 0, minutesOld: null },
      subLabel: '공식 행사 · 컴퓨터공학부 공지',
      title: 'AI 커리어 설명회',
      lines: [
        { icon: 'clock', text: '오늘 18:00–20:00' },
        { icon: 'pin', text: '301동 대강당' },
        { icon: 'users', text: '같이 갈 파티 1개 모집 중' },
      ],
      primary: { label: '같이 갈 사람 찾기', action: 'recruit', eventId: 'e1', recruiting: 1 },
      secondary: null,
      position: { latitude: 37.45016, longitude: 126.95259 },
      event: { id: 'e1', favorite: true },
      // Its 자세히 보기 opens the event's detail sheet (P06 ticket 106).
      detail: { action: 'event', eventId: 'e1' },
    });
  });
});

describe('the cards of Parties', () => {
  it("words a Party and a Quest of the User's own as the frame's cards", async () => {
    const { result } = await renderHook(useMapCards, { wrapper });

    await settle();

    const cards = result.current.data ?? [];
    expect(cards.find(({ id }) => id === 'party:q-ai')).toMatchObject({
      kind: 'party',
      mark: { type: 'place', place: 'party' },
      marker: { name: '파티 · AI 커리어 설명회 같이 가요', short: 'AI 커리어', count: 4 },
      subLabel: '파티 · 4/6명',
      title: 'AI 커리어 설명회 같이 가요',
      lines: [
        { icon: 'clock', text: '오늘 17:40–20:00' },
        { icon: 'pin', text: '301동 앞' },
        { icon: 'users', text: '김민준, 오현우, 정하은 · 4/6명' },
      ],
      primary: { label: '파티 열기', action: 'room', questId: 'q-ai' },
    });
    expect(cards.find(({ id }) => id === 'party:q-dinner')).toMatchObject({
      kind: 'shared-quest',
      mark: { type: 'place', place: 'party' },
      marker: { name: '파티 · 저녁 약속', short: '저녁 약속', count: 0 },
      subLabel: '비공개 파티 · 김민준과',
      title: '저녁 약속',
      lines: [
        { icon: 'clock', text: '오늘 20:10' },
        { icon: 'pin', text: '학생회관 (63동)' },
        { icon: 'users', text: '김민준 · 2/4명' },
        { icon: 'info', text: '활성화에 참여하면 서로 위치가 공유돼요' },
      ],
      primary: { label: '길찾기', action: 'route' },
    });
  });
});

describe('the cards of people', () => {
  it("words a Friend and a Party's member as the frame's cards", async () => {
    const { result } = await renderHook(useMapCards, { wrapper });

    await settle();

    const cards = result.current.data ?? [];
    expect(cards.find(({ id }) => id === 'friend:f1')).toMatchObject({
      mark: { type: 'person', id: 'f1', name: '김민준', photo: null, presence: 'on' },
      marker: { name: '김민준', short: '민준', count: 0 },
      subLabel: '컴퓨터공학부',
      title: '김민준',
      lines: [],
      primary: { label: '파티 만들기', action: 'private-party', userId: 'f1' },
    });
    expect(cards.find(({ id }) => id === 'party-member:pm1')).toMatchObject({
      mark: { type: 'person', id: 'pm1', name: '오현우', photo: null, presence: null },
      marker: { name: '오현우 · 활성 파티 멤버 · 위치 공유 중', short: '현우', count: 0 },
      subLabel: '산업공학과 · 친구 아님',
      title: '오현우',
      lines: [{ icon: 'info', text: '활성 파티 멤버 · 위치 공유 중' }],
      position: { latitude: 37.45519, longitude: 126.95325 },
    });
  });
});

describe('the Quest list and the cards for Quests that no Party names', () => {
  it('words a Quest by its own Join Policy: a Closed one with the Friend, an Open one with its Holders', async () => {
    process.env.EXPO_PUBLIC_MOCK_EMPTY = 'getMyParty,listParties';
    const rows = await renderHook(useQuestRows, { wrapper });
    const cards = await renderHook(useMapCards, { wrapper });

    await settle();

    expect(rows.result.current.data?.find(({ id }) => id === 'q-dinner')).toMatchObject({
      kind: 'party',
      joinPolicy: 'closed',
      kicker: '비공개 파티 · 김민준',
    });
    expect(rows.result.current.data?.find(({ id }) => id === 'q-ai')).toMatchObject({
      tone: 'open',
      joinPolicy: 'open',
      kicker: '공개 파티 · 4명',
    });
    // Its card on the map words it as its row does.
    expect(cards.result.current.data?.find(({ id }) => id === 'party:q-ai')).toMatchObject({
      subLabel: '공개 파티 · 4명',
      primary: { label: '길찾기', action: 'route' },
    });
  });
});
