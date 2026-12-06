/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { Button, color, space, text } from '@/design-system';
import { useMasterSwitch } from '@/features/sharing/use-master-switch';
import { LocationExplanation } from './main/location-explanation';
import { useSharingSwitch } from './me/use-sharing-switch';

export const MASTER_OFF = '전체 위치 공유가 꺼져 있어요';
// The friend panel's words (P06 ticket 223): what being off costs the User there.
export const MASTER_OFF_FRIENDS = '전체 위치 공유가 꺼져 있어 친구가 있는 곳이 보이지 않아요';

// What being off means where it stands, and 켜기, a button. `onTurnOn` is given by a caller whose content is drawn in
// the overlay, away from the position, as the friend panel's is.
export function MasterOffNote({ words, onTurnOn }: { words: string; onTurnOn: () => void }): ReactElement {
  return (
    <View style={styles.line}>
      <Text style={styles.words}>{words}</Text>
      <Button label="전체 위치 공유 켜기" onPress={onTurnOn} variant="secondary">
        켜기
      </Button>
    </View>
  );
}

// The line above the Friend and 파티 switches while the Master Switch is known to be off, which those switches then
// show off and disabled. Its 켜기 turns the Master Switch on as 내 정보's switch does, after the explanation where the
// location is not yet allowed.
export function MasterOffLine(): ReactElement {
  const sharing = useSharingSwitch();
  const { off } = useMasterSwitch();
  return (
    <>
      {off ? (
        <MasterOffNote
          onTurnOn={() => {
            sharing.change(true);
          }}
          words={MASTER_OFF}
        />
      ) : null}
      <LocationExplanation
        blocked={sharing.blocked}
        onAllow={sharing.allow}
        onLater={sharing.later}
        visible={sharing.explaining}
      />
    </>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: space[3], paddingVertical: space[2] },
  words: { ...text.caption, flex: 1, color: color.inkMuted },
});
