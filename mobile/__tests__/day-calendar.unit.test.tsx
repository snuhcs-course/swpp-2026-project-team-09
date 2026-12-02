/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen, userEvent, within } from '@testing-library/react-native';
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
