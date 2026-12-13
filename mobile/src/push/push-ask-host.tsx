/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-13  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { createContext, type ReactElement, type ReactNode, use, useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { practiceOn } from '@/api/practice-on';
import { Text } from '@/design-system/scaled-text';
import { BottomSheet, color, FloorButtons, FooterFloor, SheetTitle, space, text } from '@/design-system';
import { useSession } from '@/session/session';
import { FrontSurface } from '@/navigation/front-surface';
import { keep, readKeptAfterChanges } from '@/storage/kept';
import { askPushPermission, pushPermission } from './device';
import { pushUsable, registerPush } from './push-registration';

type AskForPush = () => void;

function askNothing(): void {
  // Outside the host there is no sheet to show.
}

const AskForPushContext = createContext<AskForPush>(askNothing);

// Asks the host to show the push sheet, after an action of the design's moments went through.
export function useAskForPush(): AskForPush {
  return use(AskForPushContext);
}

// Answers an ask: true when the sheet is to show, the permission undetermined and the sheet never shown on this phone,
// which then counts as shown. Granted without a prompt (Android 12 and below), the phone registers at once instead.
async function decideSheet(): Promise<boolean> {
  const permission = await pushPermission();
  if (permission === 'granted') {
    await registerPush();
    return false;
  }
  if (permission !== 'undetermined' || (await readKeptAfterChanges()).pushAsked) {
    return false;
  }
  await keep({ pushAsked: true });
  return true;
}

function PushSheet({ open, onClose }: { open: boolean; onClose: () => void }): ReactElement {
  const allow = (): void => {
    onClose();
    void askPushPermission()
      .then(async (permission) => {
        if (permission === 'granted') {
          await registerPush();
        }
      })
      .catch(() => null);
  };
  return (
    <BottomSheet
      head={<SheetTitle>나설 시각을 휴대폰으로 알려 드릴까요?</SheetTitle>}
      label="푸시 알림"
      onClose={onClose}
      open={open}
    >
      <View style={styles.body}>
        <Text style={styles.words}>나설 시각, 초대, 예약, 관심만 보내요.</Text>
      </View>
      <FooterFloor more={false}>
        <FloorButtons main={{ label: '알림 받기', onPress: allow }} other={{ label: '나중에', onPress: onClose }} />
        <Text style={styles.footer}>나중에를 고르면 알림 목록에만 남아요.</Text>
      </FooterFloor>
    </BottomSheet>
  );
}

// The one place the push sheet lives, inside the overlay host, so that it stays on screen when the screen that asked
// navigates away.
export function PushAskHost({ children }: { children: ReactNode }): ReactElement {
  const [open, setOpen] = useState(false);
  const ready = useSession().status === 'ready';
  const asking = useRef(false);
  const askForPush = useCallback((): void => {
    // An action of the Tour is not the person's own, and the sheet would cover what the Tour says to press.
    if (!pushUsable(ready) || asking.current || practiceOn()) {
      return;
    }
    asking.current = true;
    void decideSheet()
      .then((show) => {
        if (show) {
          setOpen(true);
        }
      })
      .catch(() => null)
      .finally(() => {
        asking.current = false;
      });
  }, [ready]);
  const close = useCallback((): void => {
    setOpen(false);
  }, []);
  return (
    <AskForPushContext value={askForPush}>
      {children}
      <FrontSurface>
        <PushSheet onClose={close} open={open} />
      </FrontSurface>
    </AskForPushContext>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space[5] },
  words: { ...text.body, color: color.inkMuted },
  footer: { ...text.caption, color: color.inkMuted, textAlign: 'center' },
});
