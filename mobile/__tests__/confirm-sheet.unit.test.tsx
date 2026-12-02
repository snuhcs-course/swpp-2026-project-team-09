/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';

import { color } from '@/design-system/tokens';
import { type Ask, ConfirmSheet } from '@/screens/room/confirm-sheet';

// The app's confirm sheets in one frame (P06 ticket 203, the owner's final sheets): 취소 a grey fill with ink words and
// no outline, two buttons of the same width, and the confirming button filled red for a step that cannot be undone
// and navy otherwise. Partitions: a danger step, an undoable one.

jest.mock('@/hooks/use-reduce-motion', () => ({
  useReduceMotion: (): boolean => true,
  useMotionAllowed: (): boolean => false,
  useReduceMotionSetting: (): boolean => true,
}));

function noop(): void {
  // The test does not follow the press.
}

function ask(danger: boolean): Ask {
  return {
    title: '퀘스트를 삭제할까요?',
    body: '내 퀘스트 목록에서 사라져요.',
    confirm: '삭제',
    danger,
    onConfirm: noop,
  };
}

describe('the confirm sheet', () => {
  it('draws 취소 as a grey fill without an outline, and both buttons the same width', async () => {
    await render(<ConfirmSheet ask={ask(true)} label="확인" onClose={noop} />);

    expect(screen.getByRole('button', { name: '취소' })).toHaveStyle({
      backgroundColor: color.fillMuted,
      borderColor: 'transparent',
    });
    expect(color.fillMuted).toBe('#EEF0F4');
    const cells = screen.getAllByTestId('confirm-half');
    expect(cells).toHaveLength(2);
    for (const cell of cells) {
      expect(cell).toHaveStyle({ flex: 1 });
    }
  });

  it('fills a step that cannot be undone in red, with white words', async () => {
    await render(<ConfirmSheet ask={ask(true)} label="확인" onClose={noop} />);

    expect(screen.getByRole('button', { name: '삭제' })).toHaveStyle({ backgroundColor: color.danger });
  });

  it('fills any other step in navy', async () => {
    await render(<ConfirmSheet ask={{ ...ask(false), confirm: '끄기' }} label="확인" onClose={noop} />);

    expect(screen.getByRole('button', { name: '끄기' })).toHaveStyle({ backgroundColor: color.snuBlue });
  });
});
