/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-19  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-19  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, FloorButtons, FooterFloor, space, useToastAbove } from '@/design-system';
import { useKeyboardShown } from '@/hooks/use-keyboard-height';
import { noticePlace } from '../notice-place';

interface FootProps {
  // A save or a sign-out is at work: neither button takes a press.
  working: boolean;
  // More of the form lies below what shows: it fades out over the foot.
  more: boolean;
  onSave: () => void;
  onOut: () => void;
}

// The two buttons fixed under the form, on the footer floor (P06-187): 로그아웃 outlined on the left, the save filling
// the rest. A toast sits above them. While the phone's keyboard is up they give their place to the form, which has
// little of the screen left then; they are back when the keyboard closes.
export function Foot({ working, more, onSave, onOut }: FootProps): ReactElement | null {
  const insets = useSafeAreaInsets();
  const [height, setHeight] = useState(0);
  const hidden = useKeyboardShown();
  // The toast counts the phone's own bar itself.
  useToastAbove(
    noticePlace({ kind: 'footer', height: hidden ? 0 : Math.max(0, height - insets.bottom) }, insets.bottom).bottom,
  );
  if (hidden) {
    return null;
  }
  return (
    <View
      onLayout={(event) => {
        setHeight(event.nativeEvent.layout.height);
      }}
      style={styles.foot}
      testID="onboarding-foot"
    >
      <FooterFloor bottom={insets.bottom + space[4]} more={more}>
        <FloorButtons
          main={{ label: '저장하고 시작하기', onPress: onSave, disabled: working }}
          other={{ label: '로그아웃', onPress: onOut, disabled: working }}
        />
      </FooterFloor>
    </View>
  );
}

const styles = StyleSheet.create({
  // The form's grey ends at the foot, which stands on the surface.
  foot: { backgroundColor: color.surface },
});
