/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import type { SubQuest } from '@/api/types';
import type { PostView } from '@/features/party/posts';
import { JoinSheet } from '@/screens/party/join-sheet';
import { freshWrapper } from './support/queries';

// The join confirm sheet (P06-201, the owner's points 16, 17 and 23 of 2026-12-03): the question as its title, a box
// of 파티, 일정 and 멤버, where 일정 lists every step ahead in time order, three at most and "외 N개" for the rest, and
// no line about activating. Partitions: an Open and an Approval 파티; steps sent event first (the main server's order)
// against time order; a step already over; four steps. Expected values: the owner's approved drawing.

// 2026-12-03 15:00 in Korea.
jest.mock('@/clock', () => ({
  now: (): Date => new Date('2026-12-03T06:00:00.000Z'),
  clockMoves: (): boolean => false,
}));

function step(id: string, start: string, end: string, label: string): SubQuest {
  return {
    id,
    attending: false,
    title: id,
    startsAt: start,
    endsAt: end,
    place: { placeId: null, label, latitude: null, longitude: null },
    completion: 'by_time',
    cancelled: false,
    ended: false,
  };
}

// 행사 전에 모이기 at 10:30 and the event at 11:00, both tomorrow, sent as the capture 17 had them: the event's first.
const GATHER = step('모이기', '2026-12-04T01:30:00.000Z', '2026-12-04T01:55:00.000Z', '학생회관');
const EVENT = step('세미나', '2026-12-04T02:00:00.000Z', '2026-12-04T05:30:00.000Z', '환경대학원(82동) 113호');

function post(over: Partial<PostView> = {}): PostView {
  return {
    questId: 'q-1',
    title: '환경경제 세미나 같이 가실 분',
    description: '',
    leader: { id: 'leader', name: '김태현', department: '컴퓨터공학부' },
    event: null,
    eventId: null,
    board: 'career',
    joinPolicy: 'open',
    fill: '1/4명',
    holders: 1,
    capacity: 4,
    startsAt: EVENT.startsAt,
    time: '내일 11:00–14:30',
    place: '환경대학원(82동) 113호',
    point: null,
    members: '김태현 · 친구 1명 포함',
    createdAt: '2026-12-03T05:50:00.000Z',
    role: { kind: 'open' },
    faces: [],
    friends: ['김태현'],
    steps: [EVENT, GATHER],
    ...over,
  };
}

function nothing(): void {
  // The sheet's buttons are not pressed here.
}

async function show(shown: PostView): Promise<void> {
  await render(<JoinSheet onClose={nothing} onJoin={nothing} post={shown} />, { wrapper: freshWrapper() });
}

// The lines of 일정, in their order.
function stepLines(): string[] {
  return screen
    .getAllByTestId('join-step')
    .map((line) => line.children.filter((child) => typeof child === 'string').join(''));
}

describe('the join confirm sheet', () => {
  it('lists both steps of capture 17, 10:30 before the event at 11:00', async () => {
    await show(post());
    const lines = stepLines();
    expect(lines).toEqual(['내일 10:30–10:55 · 학생회관', '내일 11:00–14:30 · 환경대학원(82동) 113호']);
  });

  it('asks "이 파티에 참여할까요?" over 파티, 일정 and 멤버, with no line about activating', async () => {
    await show(post());
    expect(screen.getByText('이 파티에 참여할까요?')).toBeTruthy();
    expect(screen.getByText('환경경제 세미나 같이 가실 분')).toBeTruthy();
    expect(screen.getByText('김태현 · 친구 1명 포함 (1/4명)')).toBeTruthy();
    expect(screen.queryByText(/활성화/u)).toBeNull();
    expect(screen.queryByText('파티장이 수락하면 들어가요.')).toBeNull();
    expect(screen.getByText('참여하기')).toBeTruthy();
  });

  it('asks an Approval 파티 "이 파티에 참여를 신청할까요?" and says the Leader lets the User in', async () => {
    await show(post({ joinPolicy: 'approval', role: { kind: 'approval', requestId: null, removed: false } }));
    expect(screen.getByText('이 파티에 참여를 신청할까요?')).toBeTruthy();
    expect(screen.getByText('파티장이 수락하면 들어가요.')).toBeTruthy();
    expect(screen.getByText('참여 신청')).toBeTruthy();
  });

  it('leaves out a step already over', async () => {
    const over = step('지난', '2026-12-03T01:00:00.000Z', '2026-12-03T02:00:00.000Z', '정문');
    await show(post({ steps: [over, EVENT] }));
    const lines = stepLines();
    expect(lines).toEqual(['내일 11:00–14:30 · 환경대학원(82동) 113호']);
  });

  it('shows the first three of four steps and "외 1개"', async () => {
    const later = step('뒤풀이', '2026-12-04T06:00:00.000Z', '2026-12-04T07:00:00.000Z', '녹두');
    const last = step('2차', '2026-12-04T08:00:00.000Z', '2026-12-04T09:00:00.000Z', '서울대입구역');
    await show(post({ steps: [last, EVENT, later, GATHER] }));
    const lines = stepLines();
    expect(lines).toEqual([
      '내일 10:30–10:55 · 학생회관',
      '내일 11:00–14:30 · 환경대학원(82동) 113호',
      '내일 15:00–16:00 · 녹두',
      '외 1개',
    ]);
  });
});
