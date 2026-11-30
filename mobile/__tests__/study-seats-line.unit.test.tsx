/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { act, render, screen, within } from '@testing-library/react-native';
import { useLayoutEffect } from 'react';
import { KWANJEONG_SECTORS } from '@/api/mock/data/study-spaces';
import { ToastProvider } from '@/design-system';
import { useLiveSeats } from '@/features/study/use-study';
import { StudyRows } from '@/screens/main/study-rows';

// P06 ticket 134, the owner's phone recording of 2026-11-30 23:51: 관정관's card opened with "좌석 현황을 읽고 있어요"
// for three frames, then the line went and the card's top dropped 28 video px. Nothing was bookable at that hour, so
// there was nothing to read. A line the card shows while the seats are read keeps its row when the read ends.

const mockNow = jest.fn<Date, []>();
const mockSeats = jest.fn<Promise<unknown>, [unknown]>();

jest.mock('@/clock', () => ({ now: (): Date => mockNow(), clockMoves: (): boolean => true }));
jest.mock('@/library/library-session', () => ({ useLibrarySession: (): object => ({ loggedIn: true }) }));
jest.mock('@/library/library', () => ({ library: { seats: (query: unknown): Promise<unknown> => mockSeats(query) } }));

// 23:51 in Seoul: every 열람실 of 관정관 closed at 23:00.
const CLOSED = new Date('2026-11-30T14:51:00.000Z');
// 10:00 in Seoul.
const OPEN = new Date('2026-12-01T01:00:00.000Z');

const STUDY = {
  rows: [{ key: 'a', name: '관정관', hours: '7A·7B·8A열람실 07:00–23:00', link: null, refusal: null }],
  sectors: KWANJEONG_SECTORS,
};

// The words of the seats line, or null while there is none.
function lineWords(): string | null {
  const line = screen.queryByTestId('study-live-seats');
  return line === null ? null : String(within(line).getByText(/좌석/u).props.children);
}

// What the seats line holds at each commit, as the phone draws it: its state, null without a line.
function Probe({ seen }: { seen: (string | null)[] }): null {
  const seats = useLiveSeats(STUDY.sectors);
  useLayoutEffect(() => {
    seen.push(seats === null || seats.state === 'none' ? null : seats.state);
  });
  return null;
}

async function shown(): Promise<(string | null)[]> {
  const seen: (string | null)[] = [];
  await render(
    <ToastProvider>
      <Probe seen={seen} />
      <StudyRows study={STUDY} />
    </ToastProvider>,
  );
  await act(async () => {
    await Promise.resolve();
  });
  return seen;
}

beforeEach(() => {
  mockSeats.mockReset();
});

// Partitions: nothing bookable now; a read that fails; a read that counts.
describe("관정관's seats line as the card opens", () => {
  it('shows no reading line when nothing is bookable now, and asks nothing', async () => {
    mockNow.mockReturnValue(CLOSED);
    const seen = await shown();

    expect(seen.filter((state) => state !== null)).toEqual([]);
    expect(lineWords()).toBeNull();
    expect(mockSeats).not.toHaveBeenCalled();
  });

  it('keeps the line’s row when the read fails', async () => {
    mockNow.mockReturnValue(OPEN);
    mockSeats.mockRejectedValue(new Error('network'));
    const seen = await shown();

    expect(seen[0]).toBe('loading');
    expect(seen).not.toContain(null);
    expect(lineWords()).toBe('좌석 현황을 읽지 못했어요');
  });

  it('turns the reading line into the count', async () => {
    mockNow.mockReturnValue(OPEN);
    mockSeats.mockResolvedValue([]);
    const seen = await shown();

    expect(seen[0]).toBe('loading');
    expect(seen).not.toContain(null);
    expect(lineWords()).toBe('남은 좌석 0 / 전체 0');
  });
});
