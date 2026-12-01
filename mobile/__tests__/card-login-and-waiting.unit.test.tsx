/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent } from '@testing-library/react-native';
import { KWANJEONG_SECTORS } from '@/api/mock/data/study-spaces';
import { ToastProvider } from '@/design-system';
import { NotYet } from '@/screens/main/place-card';
import { LOG_IN_FOR_SEATS, StudyRows } from '@/screens/main/study-rows';

// The owner's phone, 2026-12-02: 관정관's "로그인하면 좌석 현황을 볼 수 있어요" is a press that logs in, and a building's
// card keeps one height from its waiting dots to its answer, as a fact line and its 길찾기 button.

const mockLogIn = jest.fn<Promise<string>, []>(() => Promise.resolve('loggedIn'));
jest.mock('@/library/library-session', () => ({
  useLibrarySession: (): object => ({ loggedIn: false, logouts: 0, logIn: mockLogIn }),
}));

const STUDY = {
  rows: [{ key: 'a', name: '관정관', hours: '7A·7B·8A열람실 07:00–23:00', link: null, refusal: null }],
  sectors: KWANJEONG_SECTORS,
};

it('logs in from the login line of the seats', async () => {
  const user = userEvent.setup();
  await render(
    <ToastProvider>
      <StudyRows study={STUDY} />
    </ToastProvider>,
  );

  await user.press(screen.getByRole('button', { name: LOG_IN_FOR_SEATS }));

  expect(mockLogIn).toHaveBeenCalledTimes(1);
});

// The owner's own design, 2026-12-02 (P06-185): while it is asked, the card draws its real parts, the way's row with its
// navigation icon and "…" where the words will be, and 길찾기 in its place, so that nothing moves when the answer of a
// plain building comes: the same rows, the same parts. A screen reader hears "보는 중이에요" on the row.
it('waits with the rows of a plain building: the way row with "…" and 길찾기', async () => {
  const onRoute = jest.fn<undefined, []>();
  await render(<NotYet failed={false} onRetry={jest.fn<undefined, []>()} onRoute={onRoute} />);

  expect(screen.getAllByTestId('card-fact')).toHaveLength(1);
  expect(screen.getByText('…')).toBeOnTheScreen();
  expect(screen.getByLabelText('보는 중이에요')).toHaveProp('accessibilityRole', 'progressbar');
  expect(screen.getByTestId('button-row')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: '길찾기' })).toBeEnabled();
});
