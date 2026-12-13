/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import type { ScreenData } from '@/api/screen-data';
import type { QuestRowView } from '@/features/quests/adapter';
import type { ClassBlockView } from '@/features/timetable/adapter';
import { Day } from '@/screens/today/day';

// The user (2026-11-30) asked for the red "지금 HH:MM" line in 오늘 퀘스트 to go (A04 ticket 26): the rows that are over
// fold above the ones to come, with nothing drawn between them.

const mockNow = new Date('2026-11-30T13:00:00+09:00');

function mockRow(id: string, time: string, over: boolean): QuestRowView {
  return {
    id,
    kind: 'party',
    tone: 'open',
    joinPolicy: 'open',
    kicker: '공개 파티 · 2명',
    label: '공개 파티',
    title: `${id} 파티`,
    meta: `${time} · 학생회관`,
    place: '학생회관',
    time,
    daysAway: 0,
    pastDay: false,
    ended: false,
    done: false,
    over,
    position: null,
    placeId: null,
  };
}

jest.mock('@/clock', () => ({ now: (): Date => mockNow, clockMoves: (): boolean => false }));
jest.mock('@/features/quests/use-quest-rows', () => ({
  useQuestRows: (): ScreenData<QuestRowView[]> => ({
    data: [mockRow('점심', '11:00', true), mockRow('저녁', '18:00', false)],
    isPending: false,
    isError: false,
    refetch: (): void => undefined,
  }),
}));
jest.mock('@/features/timetable/use-week', () => ({
  useWeek: (): ScreenData<ClassBlockView[]> => ({
    data: [],
    isPending: false,
    isError: false,
    refetch: (): void => undefined,
  }),
}));

describe('오늘 퀘스트', () => {
  it('draws no "지금" line between the rows that are over and those to come', async () => {
    await render(<Day hidden={new Set()} />);

    expect(screen.getByRole('button', { name: '지난 퀘스트 1개' })).toBeVisible();
    expect(screen.getByText('저녁 파티')).toBeVisible();
    expect(screen.queryByText(/^지금/u)).toBeNull();
  });
});
