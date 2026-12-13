/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { BottomSheet, color, FloorButtons, FooterFloor, SheetTitle, space, text } from '@/design-system';

// A question the room asks before a step: its words, "취소", and the step's button, red for one that stops something.
export interface Ask {
  title: string;
  body: string;
  confirm: string;
  danger: boolean;
  onConfirm: () => void;
}

interface ConfirmSheetProps {
  ask: Ask | null;
  // The sheet's name: its scrim is read as "{label} 닫기".
  label: string;
  onClose: () => void;
}

// The frames' confirm sheets of the room: `활성화 확인` and `파티 나가기 확인`.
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
          <View style={styles.body}>
            <Text style={styles.words}>{ask.body}</Text>
          </View>
          <FooterFloor more={false}>
            <FloorButtons
              main={{
                label: ask.confirm,
                danger: ask.danger,
                onPress: () => {
                  onClose();
                  ask.onConfirm();
                },
              }}
              other={{ label: '취소', onPress: onClose }}
            />
          </FooterFloor>
        </>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[5] },
  words: { ...text.body, color: color.inkMuted },
});
