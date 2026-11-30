/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import type { AnswerLabel } from '@/design-system';
import { answerLabelBox, LABEL_MAX, SUB_MAX } from '@/design-system/map-answer-box';
import { MapAnswerLabel } from '@/design-system/map-answer-label';

// The user's phone, 2026-11-30 (PR 905): a 파티 answer's chosen label read "[Alpha] 알고리즘 스터디 (백준 루…" with no
// "›", since the title was cut at its end and the "›" with it. Every label that opens something at a press keeps what
// says so whatever its words' length: the words are cut, never the "›" or the meal's "메뉴 ›".

const PARTY: AnswerLabel = {
  side: 'below',
  tone: 'pick',
  title: '[Alpha] 알고리즘 스터디 (백준 루비 문제 같이 풀어요) ›',
  line: '내일(화) 15:00 · 신양학술정보관',
  number: 1,
};
const LOOKUP: AnswerLabel = {
  side: 'right',
  tone: 'person',
  title: '자연과학대학 대학원 연구동 지하 1층 세미나실 ›',
  line: null,
  number: null,
};
const MEAL: AnswerLabel = {
  side: 'right',
  tone: 'pick',
  title: '학생회관식당',
  line: '부대짬뽕&군만두 외 4 · 제육덮밥 · 돈까스 · 비빔밥',
  number: null,
  action: '메뉴 ›',
};

function widthOf(label: AnswerLabel): number {
  const { left, right } = answerLabelBox(label);
  return right - left;
}

function expectCut(words: string): void {
  const cut = screen.getByText(words);
  expect(cut.props.numberOfLines).toBe(1);
  expect(StyleSheet.flatten(cut.props.style)).toMatchObject({ flexShrink: 1 });
}

function expectKept(opens: string): void {
  expect(StyleSheet.flatten(screen.getByText(opens).props.style)).toMatchObject({ flexShrink: 0 });
}

// Partitions: a 파티's pick, a Lookup's mark with a plain tag, a meal pick's line with "메뉴 ›". Expected values: each
// wider than its label's widest (`answerLabelBox`), so drawn cut; the words cut alone.
describe('a label that opens something, with words wider than the label', () => {
  it('keeps a 파티 pick\'s "›" and cuts its title', async () => {
    expect(widthOf(PARTY)).toBe(SUB_MAX);
    await render(<MapAnswerLabel label={PARTY} />);

    expectCut('[Alpha] 알고리즘 스터디 (백준 루비 문제 같이 풀어요)');
    expectKept('›');
  });

  it('keeps a plain tag\'s "›" and cuts its title', async () => {
    expect(widthOf(LOOKUP)).toBe(LABEL_MAX);
    await render(<MapAnswerLabel label={LOOKUP} />);

    expectCut('자연과학대학 대학원 연구동 지하 1층 세미나실');
    expectKept('›');
  });

  it('keeps a meal pick\'s "메뉴 ›" and cuts its line', async () => {
    expect(widthOf(MEAL)).toBe(SUB_MAX);
    await render(<MapAnswerLabel label={MEAL} />);

    expectCut('부대짬뽕&군만두 외 4 · 제육덮밥 · 돈까스 · 비빔밥');
    expectKept('메뉴 ›');
  });
});
