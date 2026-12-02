/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, userEvent, within } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import type { CardView } from '@/features/map/adapter';
import { Card } from '@/screens/main/card';
import { CardFacts } from '@/screens/main/card-facts';

// P06 ticket 144, the card button rules of 2026-12-01: 길찾기 is not in the button row but "길찾기 ›" at the end of the
// place line, in the same place on every card, its touch area 48 high without a taller line, the place's words cut
// before it. Only a card whose one action is 길찾기 keeps it as its button. Partitions: a card whose own action is
// 길찾기 beside another (a Quest's), a card with another own action (식당), a card whose one action is 길찾기
// (a 공부공간 without seats), a card without a way there; a building's facts with the way's line, without it, and
// with a Friend's line first.

jest.mock('@/features/assistant/use-tap-answer', () => ({ useFriendFacts: (): null => null }));
jest.mock('@/features/friends/use-friend-profile', () => ({ useFriendProfile: (): null => null }));

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function noop(): void {
  // A stub's press does nothing.
}

const QUEST: CardView = {
  id: 'party:q1',
  kind: 'shared-quest',
  mark: { type: 'place', place: 'quest' },
  marker: { name: '퀘스트 · 과제', short: '과제', count: 0, minutesOld: null },
  subLabel: '퀘스트',
  title: '과제',
  lines: [
    { icon: 'clock', text: '오늘 19:00–20:00' },
    { icon: 'pin', text: '제2공학관 (302동) 아주 긴 강의실 이름 311-1호' },
  ],
  primary: { label: '길찾기', action: 'route' },
  secondary: null,
  position: { latitude: 37.4593, longitude: 126.9506 },
};

const DINING: CardView = {
  ...QUEST,
  id: 'dining:r1',
  kind: 'dining',
  lines: [{ icon: 'pin', text: '302동' }],
  primary: { label: '메뉴 보기', action: 'menu', restaurant: '302동식당' },
};

const STUDY: CardView = { ...QUEST, id: 'study:s1', kind: 'study', lines: [{ icon: 'pin', text: '62-1동' }] };

function rowWords(): (string | null)[] {
  return ['button-row-other', 'button-row-main'].map((id) => {
    const cell = screen.queryByTestId(id);
    return cell === null ? null : String(within(cell).getByText(/./u).props.children);
  });
}

async function shown(card: CardView, onRoute?: () => void, extra = false): Promise<void> {
  await render(
    <Card
      card={card}
      {...(extra ? { extra: { label: '일정 보기', onPress: noop } } : {})}
      onClose={noop}
      onPrimary={noop}
      {...(onRoute === undefined ? {} : { onRoute })}
    />,
    { wrapper },
  );
}

describe('길찾기 on a card over the map', () => {
  it('stands at the end of the place line, and leaves a Quest’s row its 일정 보기 alone, filled', async () => {
    const route = jest.fn<void, []>();
    await shown(QUEST, route, true);

    const link = screen.getByRole('button', { name: '길찾기' });
    expect(screen.getByTestId('route-link')).toHaveTextContent('길찾기 ›');
    expect(rowWords()).toEqual([null, '일정 보기']);
    await userEvent.press(link);
    expect(route).toHaveBeenCalledTimes(1);
  });

  it('keeps the place words to one line, cut before the link, and reaches 48 (20 and 14 above and below) without a taller line', async () => {
    await shown(QUEST, noop, true);

    expect(screen.getByText(QUEST.lines[1]?.text ?? '')).toHaveProp('numberOfLines', 1);
    const link = screen.getByTestId('route-link');
    expect(link).toHaveStyle({ flexShrink: 0 });
    expect(link).toHaveProp('hitSlop', { top: 14, bottom: 14, left: 14, right: 14 });
  });

  it('stands beside a card’s own other action, which keeps the row', async () => {
    await shown(DINING, noop);

    expect(screen.getByTestId('route-link')).toBeVisible();
    expect(rowWords()).toEqual([null, '메뉴 보기']);
  });

  // One rule (the owner, 2026-12-01): 길찾기 ends the place line also where it is the card's one action, and the card
  // then has no row; only a card with no place line keeps it as its button.
  it('ends the place line also where it is the card’s one action, and the card has no row', async () => {
    await shown(STUDY, noop);

    expect(screen.getByTestId('route-link')).toBeVisible();
    expect(rowWords()).toEqual([null, null]);
  });

  it('stays the button of a card with no place line', async () => {
    await shown({ ...STUDY, lines: [] }, noop);

    expect(screen.queryByTestId('route-link')).toBeNull();
    expect(rowWords()).toEqual([null, '길찾기']);
  });

  it('is on no card without a way there', async () => {
    await shown(DINING);

    expect(screen.queryByTestId('route-link')).toBeNull();
  });
});

describe('길찾기 on a building’s facts', () => {
  const WAY = { icon: 'route', text: '걸어서 5분 · 12:30 도착', strong: true, userId: null } as const;
  const FRIEND = { icon: 'user', text: '민준이 여기 있어요', strong: false, userId: 'u1' } as const;
  const MEAL = { icon: 'meal', text: '302동식당 · 점심', strong: false, userId: null } as const;

  it('ends the way’s line', async () => {
    await render(<CardFacts facts={[FRIEND, WAY]} onFriend={noop} onRoute={noop} />);

    expect(
      within(screen.getAllByTestId('card-fact')[1] ?? screen.getByText('')).getByTestId('route-link'),
    ).toBeVisible();
  });

  it('ends the first line that is not a Friend’s, which is a press of its own', async () => {
    await render(<CardFacts facts={[FRIEND, MEAL]} onFriend={noop} onRoute={noop} />);

    const [friend, meal] = screen.getAllByTestId('card-fact');
    expect(within(friend ?? screen.getByText('')).queryByTestId('route-link')).toBeNull();
    expect(within(meal ?? screen.getByText('')).getByTestId('route-link')).toBeVisible();
  });

  it('stands on a line of its own without a line to end', async () => {
    await render(<CardFacts facts={[FRIEND]} onFriend={noop} onRoute={noop} />);

    expect(screen.getByTestId('route-link')).toBeVisible();
    expect(within(screen.getByTestId('card-fact')).queryByTestId('route-link')).toBeNull();
  });
});

describe('a Quest’s 완료 on its card over the map', () => {
  // The user, 2026-12-02 (P06 ticket 190): "완료" outlined on the left of a Quest's "퀘스트 보기".
  it('leaves room on the left of 퀘스트 보기 for the Quest’s 완료, which a press runs', async () => {
    const done = jest.fn<void, []>();
    await render(
      <Card
        card={QUEST}
        extra={{ label: '퀘스트 보기', onPress: noop }}
        onClose={noop}
        onPrimary={noop}
        onRoute={noop}
        side={{ label: '완료', onPress: done }}
      />,
      { wrapper },
    );

    expect(rowWords()).toEqual(['완료', '퀘스트 보기']);
    await userEvent.press(screen.getByRole('button', { name: '완료' }));
    expect(done).toHaveBeenCalledTimes(1);
  });
});
