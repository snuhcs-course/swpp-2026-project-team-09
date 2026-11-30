/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { now } from '@/clock';
import { color, space, text } from '@/design-system';
import { leaveOnScreen, leaveWhen, leaveWordsOf } from '@/features/assistant/use-quest-leaving';
import type { ChatSheetControl } from '../chat-sheet';
import { FAILURE } from './line-types';
import type { PlanAction } from './plan-action';

// The Quest a reply offers to cancel or leave, on the conversation's latest turn only: an earlier one reopened from the
// pill's list cancels nothing (P04 ticket 24).
function leaveShown(control: ChatSheetControl): ReturnType<typeof leaveOnScreen> {
  return control.framed && control.latest ? leaveOnScreen(control.chat.bubbles) : null;
}

// 취소하기 or 나가기 in the row over the input, at the right in the danger colour (P05 ticket 116). One press does it:
// the question and the line that names the Quest are the confirmation. It takes no press while the request is on its
// way and is gone once taken.
export function leaveActionOf(control: ChatSheetControl): PlanAction | null {
  const shown = leaveShown(control);
  if (shown === null) {
    return null;
  }
  const { bubbleId, offer } = shown;
  const state = control.leave.stateOf(bubbleId, offer.questId);
  if (state === 'left') {
    return null;
  }
  const sending = state === 'sending';
  return {
    words: sending ? `${offer.label === '나가기' ? '나가는' : '취소하는'} 중이에요` : offer.label,
    label: `${offer.label}, ${offer.title} · ${leaveWhen(offer.startsAt, now())}`,
    onPress: () => {
      control.leave.leave(bubbleId, offer);
    },
    disabled: sending || control.chat.waiting,
    danger: true,
  };
}

// What the latest reply cancels or leaves, under its words: the Quest's title, cut in the middle when long, and its
// start, never cut; then how the press went. Taken, the line goes and the outcome stays.
export function LeaveRow({ control }: { control: ChatSheetControl }): ReactElement | null {
  const shown = leaveShown(control);
  if (shown === null) {
    return null;
  }
  const { bubbleId, offer } = shown;
  const state = control.leave.stateOf(bubbleId, offer.questId);
  // How the press went, which the dock's line said before P04 ticket 61: taken, the line goes and these words stay.
  const said = leaveWordsOf(offer, state);
  const outcome =
    said === null ? null : (
      <Text style={state === 'failed' ? styles.failed : styles.said} testID="leave-words">
        {said}
      </Text>
    );
  if (state === 'left') {
    return outcome;
  }
  return (
    <View style={styles.leave}>
      {outcome}
      <View style={styles.row} testID="leave-quest">
        <Text ellipsizeMode="middle" numberOfLines={1} style={styles.title}>
          {offer.title}
        </Text>
        <Text numberOfLines={1} style={styles.when}>{` · ${leaveWhen(offer.startsAt, now())}`}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  leave: { gap: space[2] },
  said: { ...text.body, color: color.ink },
  // A press that failed says so as every failure line does, in red (P01 ticket 19).
  failed: FAILURE,
  row: { alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center' },
  title: { ...text.body, flexShrink: 1, color: color.ink },
  when: { ...text.body, flexShrink: 0, color: color.ink },
});
