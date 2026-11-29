/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react-native';
import type { ReactElement, ReactNode } from 'react';
import type { CardView } from '@/features/map/adapter';
import { Card } from '@/screens/main/card';

// P06 ticket 98 (the user's phone, 2026-11-30): a single event's card, a two-line title over three lines, was shorter
// than what it holds, its button half under the AI input. The frame held a layout animation from a place's tabs card,
// whose frame it is the same as, and the animation kept a height the new content had outgrown. The frame takes its
// content's height at once, with tabs or without.

// A thing's card asks nothing of a Friend: the Friend's facts and profile, which read the phone's position, are none.
jest.mock('@/features/assistant/use-tap-answer', () => ({ useFriendFacts: (): null => null }));
jest.mock('@/features/friends/use-friend-profile', () => ({ useFriendProfile: (): null => null }));

function wrapper({ children }: { children: ReactNode }): ReactElement {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const SEMINAR: CardView = {
  id: 'event:e1',
  kind: 'global-event',
  mark: { type: 'place', place: 'official' },
  marker: { name: '기후·환경경제학', short: '기후·환경경제학', count: 0, minutesOld: null },
  subLabel: '공식 행사',
  title: '기후·환경경제학 신진 학자 세미나 (12/4)',
  lines: [
    { icon: 'clock', text: '12월 4일 (금) 11:00–14:30' },
    { icon: 'pin', text: '서울대학교 환경대학원(82동) 113호' },
    { icon: 'users', text: '같이 갈 파티 1개 모집 중' },
  ],
  primary: { label: '같이 갈 사람 찾기', action: 'recruit', eventId: 'e1', recruiting: 1 },
  secondary: null,
  position: { latitude: 37.4651, longitude: 126.9485 },
};

const TABS = {
  choices: [
    { id: 'event:e1', kind: 'official' as const, title: SEMINAR.title, detail: '' },
    { id: 'party:q1', kind: 'party' as const, title: '저녁 같이', detail: '' },
  ],
  chosen: 'event:e1',
};

function frameLayout(): unknown {
  const props: { layout?: unknown } = screen.getByTestId('map-card').props;
  return props.layout;
}

describe("a card's frame", () => {
  it('holds no layout animation on a place’s tabs card, nor on the single card drawn after it', async () => {
    const card = (tabs: typeof TABS | null): ReactElement => (
      <Card card={SEMINAR} onClose={jest.fn<void, []>()} onPrimary={jest.fn<void, []>()} tabs={tabs} />
    );
    const view = await render(card(TABS), { wrapper });

    expect(frameLayout()).toBeUndefined();

    await view.rerender(card(null));

    expect(frameLayout()).toBeUndefined();
    expect(screen.getByRole('button', { name: '같이 갈 사람 찾기' })).toBeVisible();
  });
});
