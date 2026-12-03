/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { MAP_CHIP, MAP_CHIP_MARK, MAP_CHIP_SLOP_Y, MAP_CHIP_STACK_GAP, MAP_CHIP_WORDS, MapChip } from '@/design-system';
import type { ActivePartyView } from '@/features/parties/adapter';
import { BottomControls } from '@/screens/main/bottom-controls';
import type { ChatSheetControl } from '@/screens/main/chat-sheet';
import { InterestsHint } from '@/screens/main/first-run/interests-hint';
import {
  INTERESTS_HINT,
  interestsHintBottom,
  MADE_LINE,
  madeLineBottom,
  PAST_CHATS,
  pastChatsBottom,
  type Room,
  TUTORIAL_START,
  tutorialStartBottom,
} from '@/screens/main/layout';
import { MadeQuestLine } from '@/screens/main/made-quest-line';
import { PastChats } from '@/screens/main/past-chats';
import { TutorialPill } from '@/screens/main/tutorial/tutorial-pill';

// The small chips over the map's bottom left are one part, `MapChip`, in the "이어서" chip's measures (P06-208, the
// owner on 2026-12-03: "저런 류의 칩은 그냥 크기를 통일시켜서 공용화"). Each chip keeps its own colours and words.
// Partitions: the part itself, then each chip that moved onto it. What the chips read is a stand-in.

const PARTY: ActivePartyView = { id: 'p1', title: '점심 같이', line: '응답 대기' };

jest.mock('@/features/parties/use-active-party', () => ({
  useActiveParty: (): ActivePartyView => PARTY,
}));

function nothing(): void {
  // No chip is pressed here.
}

// The chip's frame and words carry the shared measures.
function expectChip(frame: ReturnType<typeof screen.getByTestId>, words: string): void {
  expect(frame).toHaveStyle(MAP_CHIP);
  expect(screen.getByText(words)).toHaveStyle(MAP_CHIP_WORDS);
}

describe('the map chip', () => {
  it('is 34 high, 12 and 10 in from its sides, fully round, with words of 13 SemiBold and marks of 14', async () => {
    expect(MAP_CHIP).toMatchObject({ height: 34, paddingLeft: 12, paddingRight: 10 });
    expect(MAP_CHIP_WORDS).toMatchObject({ fontSize: 13, lineHeight: 18 });
    expect(MAP_CHIP_MARK).toBe(14);
    await render(
      <MapChip
        look={{ ground: '#ffffff', line: null, words: '#000000', pressed: '#eeeeee' }}
        onPress={nothing}
        place={{}}
        testID="chip"
        words="칩"
      />,
    );

    expectChip(screen.getByTestId('chip'), '칩');
  });

  it('gives every chip at the left the same height in the layout', () => {
    for (const place of [PAST_CHATS, TUTORIAL_START, INTERESTS_HINT, MADE_LINE]) {
      expect(place.height).toBe(MAP_CHIP.height);
    }
  });
});

// Partitions: the gap between two chips, and the touch areas over it.
describe('the stack of map chips', () => {
  it('stacks every chip pair the same 4 apart, the 활성 파티 chip included', () => {
    const room: Room = {
      stage: null,
      cardHeight: null,
      answerHeight: null,
      buttonRow: true,
      tutorialStart: true,
      interestsHint: true,
      madeLine: true,
      pastChats: true,
    };
    // The 활성 파티 chip is centred in the row of 48 that stands 78 up.
    const party = 78 + (48 + MAP_CHIP.height) / 2;
    const bottoms = [party, tutorialStartBottom(room), interestsHintBottom(room), madeLineBottom(room)];
    const gaps = bottoms.slice(1).map((bottom, i) => bottom - (i === 0 ? party : bottoms[i] + MAP_CHIP.height));
    gaps.push(pastChatsBottom(room) - (madeLineBottom(room) + MAP_CHIP.height));

    expect(MAP_CHIP_STACK_GAP).toBe(4);
    expect(gaps).toEqual([4, 4, 4, 4]);
  });

  it("reaches above and below only to the middle of the gap, so no chip takes its neighbour's press", async () => {
    expect(2 * MAP_CHIP_SLOP_Y).toBeLessThanOrEqual(MAP_CHIP_STACK_GAP);
    await render(
      <MapChip
        look={{ ground: '#ffffff', line: null, words: '#000000', pressed: '#eeeeee' }}
        onPress={nothing}
        place={{}}
        testID="chip"
        words="칩"
      />,
    );

    expect(screen.getByTestId('chip').props.hitSlop).toMatchObject({ top: 2, bottom: 2 });
  });
});

describe('the chips on the map chip', () => {
  it('draws 활성 파티 on it', async () => {
    await render(<BottomControls cardOpen={false} onActiveParty={nothing} />);

    expectChip(screen.getByTestId('active-party'), '활성 파티 · 응답 대기');
  });

  it('draws 이어서 on it', async () => {
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- the chip reads the control only when pressed
    const control = {} as ChatSheetControl;
    await render(
      <PastChats bottom={0} chip={{ asked: '배고파', unseen: false, conversation: null }} control={control} />,
    );

    expectChip(screen.getByTestId('past-chats'), '이어서 · 배고파');
  });

  it('draws the interests line on it', async () => {
    await render(<InterestsHint bottom={0} onPress={nothing} />);

    expectChip(screen.getByRole('button'), '관심을 맡기면 맞는 행사를 알려 드려요');
  });

  it("draws a made Quest's line on it", async () => {
    await render(<MadeQuestLine bottom={0} onPress={nothing} words="점심 같이 · 초대했어요" />);

    expectChip(screen.getByTestId('made-quest-line'), '점심 같이 · 초대했어요');
  });

  it('draws 새내기 가이드 on it, its ✕ after a line in the same frame', async () => {
    await render(<TutorialPill bottom={0} flow={{ openList: nothing, hidePill: nothing, hiding: false }} />);

    const open = screen.getByRole('button', { name: '새내기 가이드 열기' });
    expect(open).toHaveStyle({ paddingLeft: MAP_CHIP.paddingLeft, paddingRight: MAP_CHIP.paddingRight });
    expect(screen.getByText('새내기 가이드')).toHaveStyle(MAP_CHIP_WORDS);
    expect(screen.getByTestId('tutorial-pill')).toHaveStyle({
      height: MAP_CHIP.height,
      borderRadius: MAP_CHIP.borderRadius,
    });
    expect(screen.getByRole('button', { name: '새내기 가이드 숨기기' })).toBeTruthy();
  });
});
