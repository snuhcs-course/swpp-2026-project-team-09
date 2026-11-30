/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import type { ComponentProps } from 'react';
import type { PlaceChoice } from '@/features/map/place-tabs';
import { Head } from '@/screens/main/card-head';

// P06 ticket 106 (the user, 2026-11-30): one head for the single card and the place's card. The chosen thing's big
// round, its kind's words and its name on one line, ★ only for what can be kept, a small round for each other thing at
// the place, and ✕. Partitions: an event alone, an event with others, a 식당 and a 도서관 with others, a long name.

jest.mock('@/features/events/use-favorite', () => ({
  useFavorite: (): { held: boolean; on: boolean; turn: jest.Mock } => ({ held: true, on: false, turn: jest.fn() }),
}));

type Props = ComponentProps<typeof Head>;

const EVENT_CARD: Props['card'] = {
  mark: { type: 'place', place: 'official' },
  subLabel: '공식 행사',
  title: '기후·환경경제학 신진 학자 세미나 (12/4)',
  event: { id: 'e1', favorite: false },
};
const DINING_CARD: Props['card'] = { mark: { type: 'place', place: 'dining' }, subLabel: '식당', title: '302동 식당' };
const LIBRARY_CARD: Props['card'] = { mark: { type: 'place', place: 'library' }, subLabel: '도서관', title: '관정관' };

const OTHERS: PlaceChoice[] = [
  { id: 'party:q1', kind: 'party', title: '세미나 같이 갈 사람 구해요', detail: '' },
  { id: 'dining:p302', kind: 'dining', title: '302동 식당', detail: '' },
];

const noop = (): void => undefined;

async function show(props: Partial<Props> = {}): Promise<void> {
  await render(<Head card={EVENT_CARD} onClose={noop} {...props} />);
}

function buttonNames(): unknown[] {
  return screen.getAllByRole('button').map((button): unknown => button.props.accessibilityLabel);
}

describe("the card's head", () => {
  it('has no small rounds on the single card: ★ and ✕ only', async () => {
    await show();

    expect(buttonNames()).toEqual(['즐겨찾기', '닫기']);
    expect(screen.getByTestId('card-lead-official')).toBeOnTheScreen();
  });

  it('has a small round for each other thing, named by its whole title, before ✕, and a press chooses it', async () => {
    const onChoose = jest.fn<void, [string]>();
    await show({ others: OTHERS, onChoose });

    expect(buttonNames()).toEqual(['즐겨찾기', '세미나 같이 갈 사람 구해요', '302동 식당', '닫기']);
    await userEvent.setup().press(screen.getByRole('button', { name: '302동 식당' }));

    expect(onChoose).toHaveBeenCalledWith('dining:p302');
  });

  it('has ★ for an event and none for a 식당 or a 도서관', async () => {
    await show({ card: DINING_CARD, others: OTHERS.slice(0, 1) });
    expect(screen.queryByRole('button', { name: '즐겨찾기' })).toBeNull();

    await show({ card: LIBRARY_CARD });
    expect(screen.queryByRole('button', { name: '즐겨찾기' })).toBeNull();
  });

  it('draws the name on one line, cut at its end, whatever its length', async () => {
    await show({ others: OTHERS });

    const name = screen.getByRole('header', { name: EVENT_CARD.title });
    expect(name.props.numberOfLines).toBe(1);
    expect(name.props.ellipsizeMode).toBe('tail');
  });

  it('opens the detail when its name is pressed', async () => {
    const onTitle = jest.fn<void, []>();
    await show({ onTitle });

    await userEvent.setup().press(screen.getByRole('header', { name: EVENT_CARD.title }));

    expect(onTitle).toHaveBeenCalledTimes(1);
  });
});

// TaeHyun79's review of #881: a place with many things pushed the name out of the head, then ✕ off the card.
describe('the head of a place with many things', () => {
  const MANY: PlaceChoice[] = [
    ...OTHERS,
    { id: 'library:p302', kind: 'library', title: '302동 열람실', detail: '' },
    { id: 'event:e2', kind: 'official', title: '취업 특강', detail: '' },
    { id: 'event:e3', kind: 'official', title: '딥러닝 세미나', detail: '' },
  ];

  it('shows two cells at most, the first thing and "+n" for the rest, and ✕ always', async () => {
    await show({ others: MANY });

    expect(buttonNames()).toEqual(['즐겨찾기', '세미나 같이 갈 사람 구해요', '다른 4개', '닫기']);
  });

  it('chooses with "+n" the thing it is given as next', async () => {
    const onChoose = jest.fn<void, [string]>();
    await show({ others: MANY, onChoose, next: 'library:p302' });

    await userEvent.setup().press(screen.getByRole('button', { name: '다른 4개' }));

    expect(onChoose).toHaveBeenCalledWith('library:p302');
  });

  it('keeps two things as two rounds, with no "+n"', async () => {
    await show({ others: OTHERS });

    expect(screen.queryByRole('button', { name: /^다른 /u })).toBeNull();
  });
});
