/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import type { CardDetail, CardView } from '@/features/map/adapter';
import { Card, cardRow } from '@/screens/main/card';

// P06 ticket 106 and the card button rules of 2026-12-01: a card's buttons are two equal cells at most, the card's own
// action the main one on the right, filled, and its added action (a Friend's "만나기", a Quest's "일정 보기"), else
// 자세히 보기, the outlined one on the left. 길찾기 is never the main one beside another action. Partitions: own and
// detail, own and added, own alone, 길찾기 and added, a join on its way, a join done.

jest.mock('@/features/assistant/use-tap-answer', () => ({ useFriendFacts: (): null => null }));
jest.mock('@/features/friends/use-friend-profile', () => ({ useFriendProfile: (): null => null }));

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const DINNER: CardView = {
  id: 'party:q1',
  kind: 'party',
  mark: { type: 'place', place: 'party' },
  marker: { name: '저녁 같이', short: '저녁 같이', count: 0, minutesOld: null },
  subLabel: '파티 · 2/4명',
  title: '저녁 같이',
  lines: [{ icon: 'clock', text: '오늘 19:00–20:00' }],
  primary: { label: '퀘스트 보기', action: 'room', questId: 'q1' },
  secondary: null,
  position: { latitude: 37.4593, longitude: 126.9506 },
  detail: { action: 'room', questId: 'q1' },
};

function noop(): void {
  // A stub's press does nothing.
}

// The words of a cell, if it is shown.
function wordsOf(id: string): string | null {
  const cell = screen.queryByTestId(id);
  return cell === null ? null : String(within(cell).getByText(/./u).props.children);
}

// The words of each cell, left to right, and which one is the main.
function shownRow(): { other: string | null; main: string | null } {
  return { other: wordsOf('button-row-other'), main: wordsOf('button-row-main') };
}

async function shown(card: CardView, extra?: { label: string; onPress: () => void }): Promise<void> {
  await render(
    <Card
      card={card}
      {...(extra === undefined ? {} : { extra })}
      onClose={noop}
      onDetail={jest.fn<void, [CardDetail]>()}
      onPrimary={noop}
    />,
    { wrapper },
  );
}

describe("a card's buttons", () => {
  it('are 자세히 보기 on the left and the card’s own button, the main one, on the right', async () => {
    await shown(DINNER);

    expect(shownRow()).toEqual({ other: '자세히 보기', main: '퀘스트 보기' });
  });

  it('leave 자세히 보기 out beside an added action, which stands on the left: never three', async () => {
    await shown(DINNER, { label: '일정 보기', onPress: noop });

    expect(screen.queryByText('자세히 보기')).toBeNull();
    expect(shownRow()).toEqual({ other: '일정 보기', main: '퀘스트 보기' });
  });

  it('make a Friend’s 파티 만들기 the main one, with 만나기 on the left', async () => {
    const friend: CardView = {
      ...DINNER,
      id: 'friend:u1',
      primary: { label: '파티 모집하기', action: 'private-party', userId: 'u1' },
    };
    const { detail: _left, ...withoutDetail } = friend;
    await shown(withoutDetail, { label: '만나기', onPress: noop });

    expect(shownRow()).toEqual({ other: '만나기', main: '파티 모집하기' });
  });

  it('give the row to the card’s own action alone', async () => {
    const { detail: _left, ...withoutDetail } = DINNER;
    await shown(withoutDetail);

    expect(shownRow()).toEqual({ other: null, main: '퀘스트 보기' });
  });

  it('never make 길찾기 the main one beside another action', () => {
    const route = { ...DINNER, primary: { label: '길찾기', action: 'route' } as const };
    const row = cardRow(route, { extra: { label: '일정 보기', onPress: noop }, onPrimary: noop });

    expect([row.other?.label, row.main?.label]).toEqual(['길찾기', '일정 보기']);
  });

  it('show a join on its way as busy, and one done as disabled', () => {
    const joining = { ...DINNER, primary: { label: '참여하기', action: 'join', questId: 'q1', busy: true } as const };
    const joined = { ...DINNER, primary: { label: '참여했어요', action: 'join', questId: 'q1', done: true } as const };

    expect(cardRow(joining, { onPrimary: noop }).main).toMatchObject({ busy: true, disabled: false });
    expect(cardRow(joined, { onPrimary: noop }).main).toMatchObject({ busy: false, disabled: true });
  });
});
