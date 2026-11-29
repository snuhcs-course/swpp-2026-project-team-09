/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { ChatInput, color, Icon, InputBox, SearchField, TextField } from '@/design-system';
import { AiInput } from '@/screens/main/ai-input';
import { Rename } from '@/screens/me/version-rename';
import { FixedField } from '@/screens/onboarding/fixed-field';
import { Input } from '@/screens/onboarding/input';
import { TextInPlace, TitleInPlace } from '@/screens/party/form/preview-fields';

// The user's phone (2026-11-29, A04 ticket 15): in the room's 일정 form, the field "내용" lost its left inset as it took
// the focus, its words jumping to the border. On Android a change of a text field's own border or ring replaces its
// background, and the field's side padding goes back to the platform's. Every typed field of the app therefore keeps
// its own style as it takes the focus; the focus is marked on a box around it. Partitions: each field drawn with a
// `TextEntry`, focused and left. Expected value: the field's own style unchanged.

function noop(): void {
  // No owner listens.
}

const FIELDS: [string, string, () => ReactElement][] = [
  [
    'a labelled field (the room\'s "내용")',
    '내용',
    () => <TextField label="내용" onChangeText={noop} placeholder="301동 앞에서 만나기" value="" />,
  ],
  ['a field of several lines', '메모', () => <TextField label="메모" multiline onChangeText={noop} value="" />],
  [
    'a field with an error',
    '강의명',
    () => <TextField error="강의명을 입력해 주세요" label="강의명" onChangeText={noop} value="" />,
  ],
  ["the onboarding's field", '학번', () => <Input label="학번" onChangeText={noop} value="" />],
  [
    'a box of a fixed height, as the 친구 ID beside 찾기',
    '친구 ID',
    () => <InputBox accessibilityLabel="친구 ID" height={52} invalid onChangeText={noop} value="" />,
  ],
  [
    'a box with an icon before and after the words',
    '장소',
    () => (
      <InputBox
        accessibilityLabel="장소"
        leading={<Icon name="search" size={18} />}
        look="entry"
        onChangeText={noop}
        trailing={<Icon name="lock" size={16} />}
        value=""
      />
    ),
  ],
  ['a field the SNU account fills', '이름', () => <FixedField label="이름" value="김민수" />],
  ["the map's AI input", 'AI에게 메시지', () => <AiInput lift={0} onHeight={noop} onSend={noop} />],
  [
    'a search box',
    '친구 검색',
    () => <SearchField label="친구 검색" onChangeText={noop} placeholder="이름" value="" />,
  ],
  [
    "a header's search",
    '행사 검색',
    () => <SearchField label="행사 검색" onChangeText={noop} placeholder="행사" value="" variant="bare" />,
  ],
  ['the chat composer', '메시지', () => <ChatInput placeholder="메시지" />],
  ["a timetable's name", '시간표 이름', () => <Rename name="2학기" onDone={noop} />],
  [
    "a 파티's title typed in place",
    '제목',
    () => <TitleInPlace frameRef={null} marked={false} onChange={noop} value="" />,
  ],
  [
    "a 파티's text typed in place",
    '본문',
    () => <TextInPlace alone={false} frameRef={null} marked={false} onChange={noop} required value="" />,
  ],
];

function fieldStyle(label: string): TextStyle {
  const style: unknown = screen.getByLabelText(label).props.style;
  return StyleSheet.flatten<TextStyle>(Array.isArray(style) ? style : [style]);
}

describe("a typed field's own style as it takes the focus", () => {
  it.each(FIELDS)('stays the same in %s', async (_what, label, field) => {
    await render(field());
    const before = fieldStyle(label);

    await fireEvent(screen.getByLabelText(label), 'focus');
    expect(fieldStyle(label)).toEqual(before);
    await fireEvent(screen.getByLabelText(label), 'blur');
    expect(fieldStyle(label)).toEqual(before);
  });
});

function boxStyle(label: string): ViewStyle {
  const style: unknown = screen.getByLabelText(label).parent?.props.style;
  return StyleSheet.flatten<ViewStyle>(Array.isArray(style) ? style : [style]);
}

// The box around the field marks the focus in its place: the forms' border in the focus colour with a ring of one
// point, the onboarding's in the key colour with a pale ring of three. Partitions: each look, focused and left.
describe("the box's mark of the focus", () => {
  it.each([
    ['form', color.focusRing, `0 0 0 1px ${color.focusRing}`],
    ['entry', color.snuBlue, `0 0 0 3px ${color.blue100}`],
  ] as const)('shows on the %s look, and goes when the field is left', async (look, border, ring) => {
    await render(<InputBox accessibilityLabel="내용" look={look} onChangeText={noop} value="" />);
    const before = boxStyle('내용');

    await fireEvent(screen.getByLabelText('내용'), 'focus');
    expect(boxStyle('내용')).toMatchObject({ borderColor: border, boxShadow: ring });
    await fireEvent(screen.getByLabelText('내용'), 'blur');
    expect(boxStyle('내용')).toEqual(before);
  });
});
