/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, screen, userEvent, within } from '@testing-library/react-native';
import { fireGestureHandler, getByGestureTestId } from 'react-native-gesture-handler/jest-utils';
import { OverlayHost } from '@/design-system/overlay';
import { color } from '@/design-system/tokens';
import { DaySheet } from '@/screens/day-sheet';

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));
// The phone's day, a Wednesday.
jest.mock('@/clock', () => ({
  now: (): Date => new Date('2026-12-02T09:00:00+09:00'),
  clockMoves: (): boolean => true,
}));

// 퀘스트 만들기's 날짜 as a month calendar (P06 ticket 192): the month with its arrows, 일–토, the days; a past day dimmed
// and not pressed, no limit forward; today outlined, the chosen day filled navy; 오늘 at the head's right.
// Partitions: the current month and a later one; a past day, today, a later day; a Saturday and a Sunday; opened with
// no day and with a day months on; 오늘 from another month.

const noop = (): void => undefined;

async function openSheet(value: string | null = null, onPick: (dayAt: string) => void = noop): Promise<void> {
  await render(
    <OverlayHost>
      <DaySheet onClose={noop} onPick={onPick} open value={value} />
    </OverlayHost>,
  );
}

const day = (name: string): ReturnType<typeof screen.getByRole> => screen.getByRole('button', { name });
const title = (): ReturnType<typeof screen.getByTestId> => screen.getByTestId('day-calendar-month');

// One press after another, as a person turns the months.
async function nextMonths(user: ReturnType<typeof userEvent.setup>, count: number): Promise<void> {
  if (count === 0) {
    return;
  }
  await user.press(day('다음 달'));
  await nextMonths(user, count - 1);
}

describe("날짜's month", () => {
  it("shows the month's title, the week from 일 to 토 and every day of the month, under the sheet's pull bar", async () => {
    await openSheet();

    expect(screen.getByTestId('sheet-handle')).toBeOnTheScreen();
    expect(title()).toHaveTextContent('2026년 12월');
    expect(within(screen.getByTestId('day-calendar-week')).getAllByText(/^[일월화수목금토]$/u)).toHaveLength(7);
    expect(day('12월 1일 (화)')).toBeOnTheScreen();
    expect(day('12월 31일 (목)')).toBeOnTheScreen();
    expect(screen.queryByTestId('day-strip')).toBeNull();
  });

  it('dims a past day, which takes no press, and leaves today and the days after it to be chosen', async () => {
    await openSheet();

    expect(day('12월 1일 (화)')).toBeDisabled();
    expect(day('12월 2일 (수)')).toBeEnabled();
    expect(day('12월 3일 (목)')).toBeEnabled();
  });

  it('turns the previous arrow off in the current month, and on once a later month shows', async () => {
    const user = userEvent.setup();
    await openSheet();

    expect(day('이전 달')).toBeDisabled();
    await user.press(day('다음 달'));

    expect(title()).toHaveTextContent('2027년 1월');
    expect(day('이전 달')).toBeEnabled();
  });

  it('has no limit forward: a day more than a year on is chosen and picked at its noon', async () => {
    const user = userEvent.setup();
    const onPick = jest.fn<undefined, [string]>();
    await openSheet(null, onPick);

    await nextMonths(user, 14);
    expect(title()).toHaveTextContent('2028년 2월');
    expect(day('다음 달')).toBeEnabled();
    await user.press(day('2월 15일 (화)'));
    await user.press(day('확인'));

    expect(onPick).toHaveBeenCalledWith(new Date('2028-02-15T12:00:00+09:00').toISOString());
  });
});

describe("날짜's days", () => {
  it('outlines today and fills the chosen day navy', async () => {
    const user = userEvent.setup();
    await openSheet();
    await user.press(day('12월 9일 (수)'));

    expect(screen.getByTestId('day-circle-2026-12-02')).toHaveStyle({ borderColor: color.snuBlue });
    expect(screen.getByTestId('day-circle-2026-12-02')).not.toHaveStyle({ backgroundColor: color.snuBlue });
    expect(screen.getByTestId('day-circle-2026-12-09')).toHaveStyle({ backgroundColor: color.snuBlue });
    expect(day('12월 9일 (수)')).toBeSelected();
  });

  it('draws Saturday blue and Sunday red, as the day tiles do', async () => {
    await openSheet();

    expect(within(day('12월 5일 (토)')).getByText('5')).toHaveStyle({ color: color.blue600 });
    expect(within(day('12월 6일 (일)')).getByText('6')).toHaveStyle({ color: color.danger });
    expect(within(day('12월 7일 (월)')).getByText('7')).toHaveStyle({ color: color.ink });
  });

  it('opens on the month of the day chosen before', async () => {
    await openSheet(new Date('2027-03-10T12:00:00+09:00').toISOString());

    expect(title()).toHaveTextContent('2027년 3월');
    expect(day('3월 10일 (수)')).toBeSelected();
  });

  it('brings 오늘 back to this month and chooses today', async () => {
    const user = userEvent.setup();
    const onPick = jest.fn<undefined, [string]>();
    await openSheet(new Date('2027-03-10T12:00:00+09:00').toISOString(), onPick);

    await user.press(day('오늘'));

    expect(title()).toHaveTextContent('2026년 12월');
    expect(day('12월 2일 (수)')).toBeSelected();
    expect(screen.queryByRole('button', { name: '내일' })).toBeNull();
    await user.press(day('확인'));
    expect(onPick).toHaveBeenCalledWith(new Date('2026-12-02T12:00:00+09:00').toISOString());
  });
});

// The owner's phone, 2026-12-02 (P06 ticket 192): a month of six week rows made the sheet taller than one of five, so
// the arrows moved under a finger pressing › again and again. The grid keeps six rows, whatever the month.
// Partitions: a month of five rows (2026년 12월), one of six (2027년 1월).
describe("날짜's grid", () => {
  it('keeps six week rows of cells in a month of five rows and in one of six', async () => {
    const user = userEvent.setup();
    await openSheet();
    expect(screen.getAllByTestId('day-calendar-cell')).toHaveLength(42);

    await user.press(day('다음 달'));

    expect(title()).toHaveTextContent('2027년 1월');
    expect(screen.getAllByTestId('day-calendar-cell')).toHaveLength(42);
  });
});

// A horizontal drag across the grid turns the month as the arrows do (the owner's phone, 2026-12-02); a drag that is
// more down than across is the sheet's and turns nothing.
// Partitions: left, right, right in the current month, down, too short.
async function swipe(translationX: number, translationY = 0): Promise<void> {
  await act(() => {
    fireGestureHandler(getByGestureTestId('day-calendar-swipe'), [
      { translationX: 0, translationY: 0 },
      { translationX, translationY },
    ]);
  });
}

describe("날짜's swipe", () => {
  it('turns to the next month on a swipe left and back on a swipe right', async () => {
    await openSheet();

    await swipe(-80);
    expect(title()).toHaveTextContent('2027년 1월');

    await swipe(80);
    expect(title()).toHaveTextContent('2026년 12월');
  });

  it('goes no further back than the current month', async () => {
    await openSheet();

    await swipe(80);

    expect(title()).toHaveTextContent('2026년 12월');
  });

  it('turns nothing on a drag more down than across, or one too short', async () => {
    await openSheet();

    await swipe(-40, 120);
    await swipe(-20);

    expect(title()).toHaveTextContent('2026년 12월');
  });
});

// 지우기 (P06 ticket 192, the owner's word "넣어야지"): a chosen 날짜 can be taken away, from the head beside 오늘, while the
// form holds one. Partitions: a day held, none held, a sheet given no way to clear.
describe("날짜's 지우기", () => {
  it('clears the day and closes the sheet while the form holds one', async () => {
    const user = userEvent.setup();
    const onClear = jest.fn<undefined, []>();
    const onClose = jest.fn<undefined, []>();
    await render(
      <OverlayHost>
        <DaySheet
          onClear={onClear}
          onClose={onClose}
          onPick={noop}
          open
          value={new Date('2026-12-09T12:00:00+09:00').toISOString()}
        />
      </OverlayHost>,
    );

    await user.press(day('지우기'));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('is not there while no day is held, or for a sheet that cannot clear', async () => {
    const view = await render(
      <OverlayHost>
        <DaySheet onClear={noop} onClose={noop} onPick={noop} open value={null} />
      </OverlayHost>,
    );
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
    await view.unmount();

    await openSheet(new Date('2026-12-09T12:00:00+09:00').toISOString());
    expect(screen.queryByRole('button', { name: '지우기' })).toBeNull();
  });
});
