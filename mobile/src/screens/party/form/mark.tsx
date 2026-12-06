/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, FloorButtons, font, type RowAction } from '@/design-system';
import type { Missing } from '@/features/party/making';

// How the 파티 form marks a required field left empty once its button was pressed: a red outline and a red line.

export const MARK_WORDS: Record<Missing, string> = {
  title: '제목을 입력해 주세요',
  description: '본문을 입력해 주세요',
  board: '게시판을 골라 주세요',
  time: '시간을 정해 주세요',
};

// The red line of a marked field.
export function MarkLine({ missing }: { missing: Missing }): ReactElement {
  return <Text style={styles.line}>{MARK_WORDS[missing]}</Text>;
}

// The asterisk after a required field's placeholder.
export function Required(): ReactElement {
  return <Text style={styles.required}> *</Text>;
}

// "필수" on a required field, which stays while something is typed in it, unlike a placeholder's asterisk (the alpha
// test of 2026-11-30).
export function RequiredTag(): ReactElement {
  return <Text style={styles.tag}>필수</Text>;
}

// A required field's name in the line over the form's button.
const MISSING_NAMES: Record<Missing, string> = { title: '제목', description: '본문', board: '게시판', time: '시간' };

// "제목, 본문, 게시판이 필요해요": the required fields still empty, in the order given; null with none. Every name ends
// in a consonant, so the particle is always 이.
export function missingWords(missing: readonly Missing[]): string | null {
  return missing.length === 0 ? null : `${missing.map((one) => MISSING_NAMES[one]).join(', ')}이 필요해요`;
}

// The form's footer without the line, and what the line adds: its own height and the gap under it.
const FOOTER = 81;
const STILL_MISSING = 24;

// How tall the form's footer is, which its toast stands over.
export function footerHeight(missing: readonly Missing[]): number {
  return FOOTER + (missing.length === 0 ? 0 : STILL_MISSING);
}

// The form's footer: its button, and over it a grey line that names the required fields still empty, there before
// any press and gone once nothing is missing.
export function FormFooter({ missing, main }: { missing: readonly Missing[]; main: RowAction }): ReactElement {
  const words = missingWords(missing);
  return (
    <>
      {words === null ? null : (
        <Text style={styles.still} testID="missing-line">
          {words}
        </Text>
      )}
      <FloorButtons main={main} />
    </>
  );
}

// The outline sits outside the words it frames, so that they stay in line with the rest of the page, and is there
// unmarked too, in no colour, so that a mark moves nothing.
const OUTSIDE = 8;
const BORDER = 1.5;

export const markStyles = StyleSheet.create({
  frame: {
    marginHorizontal: -OUTSIDE,
    paddingHorizontal: OUTSIDE - BORDER,
    borderWidth: BORDER,
    borderColor: 'transparent',
    borderRadius: 12,
  },
  marked: { borderColor: color.danger },
});

const styles = StyleSheet.create({
  line: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.danger },
  required: { color: color.danger },
  tag: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: color.danger },
  still: {
    height: 16,
    marginBottom: STILL_MISSING - 16,
    textAlign: 'center',
    fontFamily: font.medium,
    fontSize: 12,
    lineHeight: 16,
    color: color.inkMuted,
  },
});
