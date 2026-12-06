/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useSegments } from 'expo-router';
import { createContext, type ReactElement, type ReactNode, use, useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { lobbyQuery } from '@/api/queries';
import type { Lobby } from '@/api/types';
import { myUserId } from '@/auth/sign-in';
import { BottomSheet, Button, color, SheetTitle, space, text } from '@/design-system';
import { Text } from '@/design-system/scaled-text';
import { useAskedFriendSheet } from '@/features/friends/friend-sheet-asked';
import { type AskFacts, askOf } from '@/features/sharing/ask-rules';
import { practising } from '@/features/tour/rules';
import { useTour } from '@/features/tour/use-tour';
import { usePosition } from '@/position';
import { keepSharingAsk, readSharingAsk, type SharingAskKept } from '@/storage/sharing-ask';
import { LocationExplanation } from './main/location-explanation';
import { useSharingSwitch } from './me/use-sharing-switch';

// The first-run ask to turn the Master Switch on (P06 ticket 223): a sheet shown once an account on a phone to a User
// whose Master Switch is off, after Onboarding and to a User who had the app before it. It comes before the Tour's
// start sheet, and "위치 공유 켜기" does what 내 정보's switch does, with the system's prompt right after it: the sheet
// says what the explanation before the prompt says, so that one is not shown. "나중에", the scrim and Android's back
// leave the switch off, and nothing asks again by itself. Its lines hold for every User: a Friend sees as much as the
// User set for them, and the members of a running 파티 the User shares with see the exact position, Friends or not,
// which a User who turned the switch off during an activation gets back with it.

export const ASK_TITLE = '친구와 서로 어디 있는지 볼까요?';
export const ASK_LINES: readonly string[] = [
  '위치 공유를 켜면 친구에게는 친구마다 정한 만큼만 보여요. 처음에는 지금 있는 건물까지예요.',
  '활성 파티에서는 그 파티의 위치 공유를 켠 멤버끼리 정확한 위치가 보여요. 친구가 아니어도요.',
  '친구가 있는 곳은 나와 친구가 둘 다 켜 두었을 때만 보여요.',
  '내 정보에서 언제든 끌 수 있어요.',
];
export const ASK_PERMISSION = '켜면 휴대폰이 위치 권한을 물어봐요.';
export const ASK_ON = '위치 공유 켜기';
export const ASK_LATER = '나중에';
// Short enough for a toast's two lines at the largest font.
export const ASK_DONE = '위치 공유를 켰어요';

export interface SharingAsk {
  // The Tour's start sheet and the map's own explanation of the location wait: the ask is not settled yet.
  holds: boolean;
  // The User answered the sheet on this phone, either way: the map's explanation no longer comes by itself.
  answered: boolean;
}

const NO_ASK: SharingAsk = { holds: false, answered: false };

const SharingAskContext = createContext<SharingAsk>(NO_ASK);

const ASK_KEY = 'sharing-ask';

// What the phone keeps of the ask, read once for the signed-in User and changed with an answer.
function useKept(): { kept: SharingAskKept | null | undefined; keep: (kept: SharingAskKept) => void } {
  const queryClient = useQueryClient();
  const userId = myUserId();
  const key = [ASK_KEY, userId];
  const kept = useQuery({ queryKey: key, queryFn: () => readSharingAsk(userId), staleTime: Infinity }).data;
  const keep = (next: SharingAskKept): void => {
    queryClient.setQueryData<SharingAskKept | null>(key, next);
    void keepSharingAsk(userId, next).catch(() => null);
  };
  return { kept, keep };
}

function switchOf({ masterSwitch, masterOffAsked }: Lobby): { on: boolean; offAsked: boolean } {
  return { on: masterSwitch, offAsked: masterOffAsked };
}

// The Master Switch as the Lobby holds it, or why it is not known, and whether the User answered the question before
// turning it off.
function useMaster(): Pick<AskFacts, 'master' | 'offAsked'> {
  const { data, isPending } = useQuery({ ...lobbyQuery, select: switchOf });
  if (data === undefined) {
    return { master: isPending ? 'pending' : 'unknown', offAsked: false };
  }
  return { master: data.on ? 'on' : 'off', offAsked: data.offAsked };
}

interface SheetProps {
  open: boolean;
  // The system asks for the location once the User presses "위치 공유 켜기".
  prompts: boolean;
  onTurnOn: () => void;
  onLater: () => void;
}

// The sheet: what turning it on shows and to whom, and two buttons. Neither is chosen beforehand.
export function SharingAskSheet({ open, prompts, onTurnOn, onLater }: SheetProps): ReactElement {
  return (
    <BottomSheet
      head={<SheetTitle>{ASK_TITLE}</SheetTitle>}
      label="위치 공유 안내"
      onClose={onLater}
      open={open}
      testID="sharing-ask"
    >
      <View style={styles.body}>
        {ASK_LINES.map((line) => (
          <Text key={line} style={styles.words}>
            {line}
          </Text>
        ))}
        {prompts ? <Text style={styles.small}>{ASK_PERMISSION}</Text> : null}
        <View style={styles.buttons}>
          <Button full onPress={onTurnOn} size="lg">
            {ASK_ON}
          </Button>
          <Button full onPress={onLater} size="lg" variant="secondary">
            {ASK_LATER}
          </Button>
        </View>
      </View>
    </BottomSheet>
  );
}

// Whether the sheet waits: a screen outside the tabs is in front, or a new Friend's sheet is open.
function useWaits(): boolean {
  const segments: readonly string[] = useSegments();
  const friendSheet = useAskedFriendSheet();
  return segments[1] !== '(tabs)' || friendSheet !== null;
}

// The ask for the signed-in place, inside the Tour's provider and the position's: its sheet, and what the Tour's start
// sheet and the map's explanation read of it.
export function SharingAskProvider({ children }: { children: ReactNode }): ReactElement {
  const { kept, keep } = useKept();
  const { master, offAsked } = useMaster();
  const sharing = useSharingSwitch();
  const { permission } = usePosition();
  const { phase } = useTour();
  const waits = useWaits();
  const [turning, setTurning] = useState(false);
  const busy = turning || sharing.explaining;
  const { asking, holds, marksOn } = askOf({ kept, master, offAsked, practising: practising(phase), waits, busy });
  const markOn = useEffectEvent(() => {
    keep('on');
  });
  useEffect(() => {
    if (marksOn) {
      markOn();
    }
  }, [marksOn]);
  const turnOn = (): void => {
    keep('answered');
    setTurning(true);
    void sharing.turnOnExplained(ASK_DONE).finally(() => {
      setTurning(false);
    });
  };
  return (
    <SharingAskContext value={{ holds, answered: kept === 'answered' }}>
      {children}
      <SharingAskSheet
        onLater={() => {
          keep('answered');
        }}
        onTurnOn={turnOn}
        open={asking}
        prompts={permission === 'unasked' || permission === 'refused'}
      />
      <LocationExplanation
        blocked={sharing.blocked}
        onAllow={sharing.allow}
        onLater={sharing.later}
        visible={sharing.explaining}
      />
    </SharingAskContext>
  );
}

// Outside the provider, as in a screen drawn alone, nothing is asked and nothing waits.
export function useSharingAsk(): SharingAsk {
  return use(SharingAskContext);
}

const styles = StyleSheet.create({
  body: { gap: space[2], paddingHorizontal: space[5] },
  words: { ...text.body, color: color.ink },
  small: { ...text.caption, color: color.inkMuted },
  buttons: { gap: space[2], marginTop: space[3] },
});
