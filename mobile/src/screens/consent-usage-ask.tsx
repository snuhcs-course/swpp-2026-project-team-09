/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import { BottomSheet, Button, color, FooterFloor, SheetTitle, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';

// Who receives usage data, as the consent screen's usage row and the ask both say it.
export const USAGE_RECEIVER = 'PostHog(미국)';

// The one ask of the consent screen (P08 ticket 23): its title, its sentences, and its two answers. The sentences say
// no more than the privacy policy's part on usage data does.
export const USAGE_ASK = {
  title: '사용 기록을 보내 주실래요?',
  body: [
    'SNU Now는 지금 베타 테스트 중이에요. 사용 기록이 있으면 무엇을 고쳐야 할지 알 수 있어요.',
    `어떤 기능을 썼는지와 얼마나 걸렸는지를 ${USAGE_RECEIVER}에 보내요. 이름, 위치, 묻거나 쓴 내용은 보내지 않아요.`,
    '보내지 않아도 모든 기능을 그대로 쓸 수 있어요. 내 정보 › 사용 기록 보내기에서 언제든 켜고 끌 수 있어요.',
  ],
  send: '보내고 시작',
  startWithout: '보내지 않고 시작',
} as const;

interface UsageAskProps {
  open: boolean;
  // "보내고 시작": the usage row is ticked, and the User agrees.
  onSend: () => void;
  // "보내지 않고 시작": the User agrees with the usage row as it stands, not ticked.
  onStartWithout: () => void;
  // The scrim, the handle and Android's back: the consent screen again, with nothing changed.
  onClose: () => void;
}

// When the ask shows, and what its answers do. "동의하고 시작" (`start`) with the usage row not ticked opens it once:
// "보내고 시작" ticks the row and agrees, "보내지 않고 시작" agrees with the row as it stands, and closing it changes
// nothing, so the next press asks again. It does not open with the row ticked, nor once it is settled: by "전체 동의"
// (`settle`), after which a row not ticked is one the User saw ticked and cleared, or by an answer, so that the press
// after a failed send goes straight on. `agree` is given the choice on usage data to send. `required` is whether the
// three required rows are ticked: an answer given without them closes the ask and sends nothing, as "동의하고 시작"
// takes no press without them. A screen reader is told the title when the ask opens, since the sheet moves no focus.
export function useUsageAsk(
  usage: boolean,
  required: boolean,
  agree: (usage: boolean) => void,
): { start: () => void; settle: () => void; sheet: UsageAskProps } {
  const [settled, setSettled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) {
      AccessibilityInfo.announceForAccessibility(USAGE_ASK.title);
    }
  }, [open]);
  const settle = (): void => {
    setSettled(true);
  };
  const answer = (chosen: boolean): void => {
    setOpen(false);
    if (!required) {
      return;
    }
    settle();
    agree(chosen);
  };
  return {
    start: (): void => {
      if (usage || settled) {
        agree(usage);
      } else {
        setOpen(true);
      }
    },
    settle,
    sheet: {
      open,
      onSend: (): void => {
        answer(true);
      },
      onStartWithout: (): void => {
        answer(false);
      },
      onClose: (): void => {
        setOpen(false);
      },
    },
  };
}

// Asked when "동의하고 시작" is pressed with the usage row not ticked. The two answers stand one over the other at the
// same width and height, the first filled and the second outlined, so that neither is the smaller one. A screen
// reader reads the title, the sentences and then the two buttons by their words.
export function UsageAsk({ open, onSend, onStartWithout, onClose }: UsageAskProps): ReactElement {
  return (
    <BottomSheet
      head={<SheetTitle>{USAGE_ASK.title}</SheetTitle>}
      label="사용 기록 묻기"
      onClose={onClose}
      open={open}
      testID="usage-ask"
    >
      <View style={styles.body}>
        {USAGE_ASK.body.map((sentence) => (
          <Text key={sentence} lineBreakStrategyIOS="hangul-word" style={styles.words}>
            {sentence}
          </Text>
        ))}
      </View>
      <FooterFloor more={false}>
        <Button full onPress={onSend} size="lg">
          {USAGE_ASK.send}
        </Button>
        <Button full onPress={onStartWithout} size="lg" variant="secondary">
          {USAGE_ASK.startWithout}
        </Button>
      </FooterFloor>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: { gap: space[2], paddingHorizontal: space[5] },
  words: { ...text.body, color: color.inkMuted },
});
