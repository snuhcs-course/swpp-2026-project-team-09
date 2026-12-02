/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { BottomSheet, Button, color, FooterFloor, SheetTitle, space, text } from '@/design-system';

// A question asked before a step: its words, "취소", and the step's button.
export interface Ask {
  title: string;
  body: string;
  confirm: string;
  // A step that cannot be undone, as 삭제, 나가기, 내보내기 or 신청 취소: its button is filled red. Any other is navy.
  danger: boolean;
  onConfirm: () => void;
}

interface ConfirmSheetProps {
  ask: Ask | null;
  // The sheet's name: its scrim is read as "{label} 닫기".
  label: string;
  onClose: () => void;
}

// Every confirm sheet of the app in one frame (P06 ticket 203, the owner's final sheets): the question as the head, its
// words, and two buttons of the same width, 취소 in a grey fill and the step's button filled, red for one that cannot
// be undone and navy otherwise.
export function ConfirmSheet({ ask, label, onClose }: ConfirmSheetProps): ReactElement {
  return (
    <BottomSheet
      head={ask === null ? undefined : <SheetTitle>{ask.title}</SheetTitle>}
      label={label}
      onClose={onClose}
      open={ask !== null}
    >
      {ask === null ? null : (
        <>
          {ask.body === '' ? null : (
            <View style={styles.body}>
              <Text style={styles.words}>{ask.body}</Text>
            </View>
          )}
          <FooterFloor more={false}>
            <View style={styles.row} testID="confirm-buttons">
              <View style={styles.half} testID="confirm-half">
                <Button full onPress={onClose} size="lg" variant="muted">
                  취소
                </Button>
              </View>
              <View style={styles.half} testID="confirm-half">
                <Button
                  full
                  onPress={() => {
                    onClose();
                    ask.onConfirm();
                  }}
                  size="lg"
                  variant={ask.danger ? 'destructive' : 'primary'}
                >
                  {ask.confirm}
                </Button>
              </View>
            </View>
          </FooterFloor>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[5] },
  words: { ...text.body, color: color.inkMuted },
  row: { flexDirection: 'row', gap: space[2] },
  half: { flex: 1 },
});
