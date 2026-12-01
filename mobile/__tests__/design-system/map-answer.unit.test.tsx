/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { ANSWER_SYMBOL_BOX, type AnswerLabel, CAPSULE, color, MapAnswerMark } from '@/design-system';

const PLAIN: AnswerLabel = { side: 'right', tone: 'person', title: '민수 · 18분', line: null, number: null };

// Partitions: no symbol, the User, and a Friend's face with a solid or a dashed ring. Expected values: the brief's
// look of a mark and the wireframes, and ticket 18's letters in a face, the everyday Avatar's.
// TaeHyun79's review of #923: the map mark keeps to its start (`alignSelf: 'flex-start'`), which beat the symbol box's
// centring, so a face of 32 in the box of 36 stood 2 left of its place. Whatever it draws sits in the box's middle.
describe("MapAnswerMark: the symbol in its box's middle", () => {
  it.each([
    ['a face', { type: 'face', name: '김민준', dashed: false }],
    ['a dropped dot', { type: 'dot', role: 'dropped', number: null }],
  ] as const)('centres %s across the box', async (_, symbol) => {
    await render(<MapAnswerMark label={null} symbol={symbol} testID="mark" />);

    const [held] = screen.getByTestId('mark:symbol').children;
    if (held === undefined || typeof held === 'string') {
      throw new Error('The symbol box holds nothing');
    }
    expect(held).toHaveStyle({ alignSelf: 'center' });
  });
});

describe("MapAnswerMark: a person's symbol", () => {
  it("keeps a symbol box of 32 by 32, the chosen mark's side, when no symbol is drawn", async () => {
    await render(<MapAnswerMark label={PLAIN} symbol={null} testID="mark" />);

    expect(ANSWER_SYMBOL_BOX).toBe(32);
    expect(screen.getByTestId('mark:symbol')).toHaveStyle({ width: 32, height: 32 });
  });

  it("draws the User as the design system's own dot", async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'me' }} />);

    expect(screen.getByLabelText('내 위치')).toBeVisible();
  });

  // P06-143: the everyday map's face round, 32.
  it("draws a Friend as a round of 32 with the everyday Avatar's letters and a solid ring", async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'face', name: '김민준', dashed: false }} testID="mark" />);

    expect(screen.getByText('민준')).toBeVisible();
    expect(screen.getByTestId('mark:face')).toHaveStyle({
      width: 32,
      height: 32,
      borderWidth: 2,
      borderColor: color.friend,
      borderStyle: 'solid',
      backgroundColor: color.friendSoft,
    });
  });

  it('dashes the ring of a Friend whose position comes from the Timetable', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'face', name: '민수', dashed: true }} testID="mark" />);

    expect(screen.getByTestId('mark:face')).toHaveStyle({ borderStyle: 'dashed' });
  });
});

// Partitions: a face without a badge, with "?" for an invitation that waits, and with "✓" for an acceptance.
// Expected values: the P02 spec, "How each Friend stands", and the wireframe of the card after inviting.
describe("MapAnswerMark: a Friend's badge", () => {
  it('draws no badge on a face without one', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'face', name: '민수', dashed: true }} testID="mark" />);

    expect(screen.queryByTestId('mark:badge')).toBeNull();
  });

  it.each([
    ['waiting', '?', color.inkMuted],
    ['accepted', '✓', color.friend],
  ] as const)('draws the badge %s as "%s" at the upper right of the symbol box', async (badge, sign, tone) => {
    await render(
      <MapAnswerMark label={null} symbol={{ type: 'face', name: '민수', dashed: true, badge }} testID="mark" />,
    );

    expect(screen.getByText(sign)).toBeVisible();
    expect(screen.getByTestId('mark:badge')).toHaveStyle({
      position: 'absolute',
      top: -5,
      right: -5,
      backgroundColor: tone,
    });
  });
});

// P06-143: an answer's face is the everyday map's face round; the green dot of the exact level is gone.
describe("MapAnswerMark: a Friend's face", () => {
  it('draws the face round of 32 in the friend green, with no green dot', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'face', name: '지은', dashed: false }} testID="mark" />);

    expect(screen.getByText('지은')).toBeVisible();
    expect(screen.getByTestId('mark:face')).toHaveStyle({ width: 32, height: 32, borderColor: color.friend });
    expect(screen.queryByTestId('mark:exact')).toBeNull();
  });

  it('keeps the badge, 16, at the upper right', async () => {
    await render(
      <MapAnswerMark
        label={null}
        symbol={{ type: 'face', name: '지은', dashed: false, badge: 'accepted' }}
        testID="mark"
      />,
    );

    expect(screen.getByTestId('mark:badge')).toHaveStyle({ top: -5, right: -5, width: 16 });
  });
});

// Partitions: a dot of each role, with a number and without. Expected values: the brief's look of a mark and the
// wireframes.
describe('MapAnswerMark: a dot', () => {
  it("draws the pick as a round in the Quest's colour, the party's navy, with its number in white", async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role: 'pick', number: 3 }} testID="mark" />);

    expect(screen.getByTestId('mark:dot')).toHaveStyle({ backgroundColor: color.snuBlue });
    expect(screen.getByText('3')).toHaveStyle({ color: color.onPrimary });
  });

  it('draws a candidate as the pale round with its number in navy (P06-131)', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role: 'candidate', number: 4 }} testID="mark" />);

    expect(screen.getByTestId('mark:dot')).toHaveStyle({ borderColor: color.snuBlue, backgroundColor: color.blue50 });
    expect(screen.getByText('4')).toHaveStyle({ color: color.snuBlue });
  });

  it('draws a Restaurant that does not fit as a small faint round without a number', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role: 'dropped', number: null }} testID="mark" />);

    expect(screen.getByTestId('mark:dot')).toHaveStyle({ backgroundColor: color.border });
    expect(screen.queryByText(/\d/u)).toBeNull();
  });

  it('draws the next Class as a navy square with round corners', async () => {
    await render(<MapAnswerMark label={null} symbol={{ type: 'dot', role: 'next', number: null }} testID="mark" />);

    expect(screen.getByTestId('mark:dot')).toHaveStyle({ backgroundColor: color.snuBlue });
    expect(screen.getByTestId('mark:dot')).not.toHaveStyle({ borderRadius: 999 });
  });
});

// Partitions: the four sides. Expected values: the brief's look of a mark.
describe("MapAnswerMark: a label's side", () => {
  it.each([
    ['right', 'row'],
    ['left', 'row-reverse'],
    ['below', 'column'],
    ['above', 'column-reverse'],
  ] as const)('puts a label on the side %s of the symbol box, 2 apart', async (side, direction) => {
    await render(<MapAnswerMark label={{ ...PLAIN, side }} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark')).toHaveStyle({ flexDirection: direction, gap: 2 });
  });
});

// Partitions: a label moved to share an edge at the left of its mark and at the right. Expected values:
// ticket 08's labels sharing an edge, the move away from the symbol box.
describe("MapAnswerMark: a label's shift", () => {
  it('stands a label at the left its shift further from the symbol box', async () => {
    await render(<MapAnswerMark label={{ ...PLAIN, side: 'left', shift: 9 }} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark:label')).toHaveStyle({ marginRight: 9 });
  });

  it('stands a label at the right its shift further from the symbol box', async () => {
    await render(<MapAnswerMark label={{ ...PLAIN, shift: 2 }} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark:label')).toHaveStyle({ marginLeft: 2 });
  });
});

// Partitions: a plain tone and the pick's; a label with a line and without; with a number badge and without.
// Expected values: the brief's look of a mark.
describe("MapAnswerMark: a label's tone", () => {
  it('shows a plain label on one line, cut at 180 points', async () => {
    await render(<MapAnswerMark label={PLAIN} symbol={null} testID="mark" />);

    expect(screen.getByText('민수 · 18분')).toHaveProp('numberOfLines', 1);
    expect(screen.getByTestId('mark:label')).toHaveStyle({ maxWidth: 180, backgroundColor: color.surface });
    expect(screen.getByTestId('mark:label')).not.toHaveStyle({ borderColor: color.quest });
  });

  it("shows the pick's title, its time in gold, and its number, inside the Quest's navy border", async () => {
    await render(
      <MapAnswerMark
        label={{ side: 'below', tone: 'pick', title: '302동식당', line: '12:15 점심', number: 1 }}
        symbol={null}
        testID="mark"
      />,
    );

    expect(screen.getByText('302동식당')).toBeVisible();
    expect(screen.getByText('12:15 점심')).toHaveStyle({ color: color.quest });
    expect(screen.getByText('1')).toBeVisible();
    expect(screen.getByTestId('mark:label')).toHaveStyle({ borderColor: color.snuBlue });
  });

  it('shows a label without a number badge when its number is null', async () => {
    await render(<MapAnswerMark label={{ ...PLAIN, tone: 'candidate', title: '3식당' }} symbol={null} />);

    expect(screen.getByText('3식당')).toBeVisible();
    expect(screen.queryByText(/\d$/u)).toBeNull();
  });
});

// Partitions: the dark tone of a meeting flag and the muted one of a Restaurant that does not fit. Expected values:
// the brief's look of a mark.
describe("MapAnswerMark: a label's dark and muted tones", () => {
  it('shows a meeting flag in white words on the dark ink', async () => {
    await render(
      <MapAnswerMark
        label={{ ...PLAIN, side: 'above', tone: 'meeting', title: '12:18 민수와 만남' }}
        symbol={null}
        testID="mark"
      />,
    );

    expect(screen.getByTestId('mark:label')).toHaveStyle({ backgroundColor: color.ink });
    expect(screen.getByText('12:18 민수와 만남')).toHaveStyle({ color: color.onPrimary });
  });

  it('mutes the words of a Restaurant that does not fit', async () => {
    await render(
      <MapAnswerMark
        label={{ ...PLAIN, side: 'left', tone: 'dropped', title: '301동식당 · 5분밖에 못 있어요' }}
        symbol={null}
      />,
    );

    expect(screen.getByText('301동식당 · 5분밖에 못 있어요')).toHaveStyle({ color: color.inkMuted });
  });
});

// Partitions: the way there and the way on. Expected values: P04 ticket 76's pills, which follow their leg, by the
// shuttle too: the way there's dark with white words, the way on's pale with dark words.
describe("MapAnswerMark: a leg's pill", () => {
  it.each([
    ['leg', '15분', color.snuBlue, color.onPrimary],
    ['legOn', '17분', color.blue100, color.snuBlue],
  ] as const)('draws a %s pill "%s" on %s in %s words', async (tone, title, ground, words) => {
    await render(<MapAnswerMark label={{ ...PLAIN, side: 'above', tone, title }} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark:label')).toHaveStyle({ backgroundColor: ground });
    expect(screen.getByText(title)).toHaveStyle({ color: words });
  });
});

// Partitions: a capsule running to the right and to the left. Expected values: the board of P04 ticket 83, a white
// capsule with the light border, as high as the round's room, holding the minutes in ink and no number.
describe("MapAnswerMark: a meal candidate's minutes", () => {
  it.each(['right', 'left'] as const)('is a capsule of the minutes alone, running to the %s', async (side) => {
    const minutes: AnswerLabel = { side, tone: 'minutes', title: '19분', line: null, number: null };
    await render(<MapAnswerMark label={minutes} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark')).toHaveStyle({
      minHeight: CAPSULE,
      flexDirection: side === 'left' ? 'row-reverse' : 'row',
      backgroundColor: color.surface,
      borderColor: color.border,
    });
    expect(screen.getByTestId('mark:minutes')).toHaveTextContent('19분');
    expect(screen.getByTestId('mark:minutes')).toHaveStyle({ color: color.ink });
    expect(screen.queryByTestId('mark:symbol')).toBeNull();
    expect(screen.queryByText(/^\d+$/u)).toBeNull();
  });
});

// Partitions: a candidate without a round of its own, with its minutes and with them given way. Expected values: the
// orchestrator's decision (P04 ticket 83), its numbered round inside the capsule, or the round alone in its coral rim
// (P04 ticket 91).
describe("MapAnswerMark: a meal candidate's minutes beside a spot another mark holds", () => {
  it('holds the numbered round inside the capsule', async () => {
    const minutes: AnswerLabel = { side: 'right', tone: 'minutes', title: '26분', line: null, number: 4 };
    await render(<MapAnswerMark label={minutes} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark:label:dot')).toHaveTextContent('4');
    expect(screen.getByTestId('mark:label:minutes')).toHaveTextContent('26분');
    expect(screen.getByTestId('mark:label')).toHaveStyle({ borderColor: color.border });
  });

  it('is the numbered round alone when its minutes give way', async () => {
    const number: AnswerLabel = { side: 'right', tone: 'minutes', title: '', line: null, number: 7 };
    await render(<MapAnswerMark label={number} symbol={null} testID="mark" />);

    expect(screen.getByTestId('mark:label:dot')).toHaveTextContent('7');
    expect(screen.getByTestId('mark:label:dot')).toHaveStyle({ width: 24, borderColor: color.meal });
    expect(screen.queryByTestId('mark:label:minutes')).toBeNull();
  });
});
