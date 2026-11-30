/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { color, radius, space, text } from '@/design-system';
import type { PartyStep } from '@/features/party/party-scene';
import { koreaClock } from '@/korea-time';
import { ConditionChips } from './condition-chips';

// The party scene's column (the user's phone, 2026-11-30): its steps as rows, then who comes as the answers' "같이" row,
// read-only. The same at every height of the sheet.

const NO_TIME = '시간 미정';
const NO_PLACE = '장소 미정';

function timeOf({ startsAt, endsAt }: PartyStep): string {
  if (startsAt === null) {
    return NO_TIME;
  }
  return endsAt === null ? koreaClock(startsAt) : `${koreaClock(startsAt)}–${koreaClock(endsAt)}`;
}

// A step's words after its number: "자료 조사 · 15:00–16:00 · 제2공학관", and with no name of its own when it only says
// the title again, "19:00–20:00 · 교수회관 근처".
export function stepWords(step: PartyStep, title: string): string {
  const parts = [step.title === title ? null : step.title, timeOf(step), step.place?.label ?? NO_PLACE];
  return parts.filter((part) => part !== null).join(' · ');
}

interface PartyStepsProps {
  steps: readonly PartyStep[];
  title: string;
  // The step whose mark on the map was pressed, numbered from 1: its row stands out.
  focused: number | null;
}

export function PartySteps({ steps, title, focused }: PartyStepsProps): ReactElement {
  return (
    <View style={styles.steps} testID="party-steps">
      {steps.map((step, index) => (
        <View
          key={step.id}
          style={[styles.step, focused === index + 1 && styles.focused]}
          testID={`party-step-${String(index + 1)}`}
        >
          <View style={styles.number}>
            <Text style={styles.numberLabel}>{index + 1}</Text>
          </View>
          <Text numberOfLines={2} style={styles.words}>
            {stepWords(step, title)}
          </Text>
        </View>
      ))}
    </View>
  );
}

function ignore(): void {
  // The "같이" row of a 파티 one is not in yet takes no press.
}

const NO_FRIENDS: ReadonlySet<string> = new Set();

// Who is in so far, as the answers' "같이" row with its adding switched off: "같이", the people as chips, and how many of
// how many in grey.
interface TogetherProps {
  holders: readonly { name: string }[];
  capacity: number;
  // How many are in, where it is more than the names shown: a recruiting 파티 names its Leader alone, and one's own scene
  // names the others, counting the User.
  count?: number;
}

export function Together({ holders, capacity, count = holders.length }: TogetherProps): ReactElement {
  const chips = holders.map(({ name }) => ({ kind: 'person' as const, text: name, userId: null }));
  return (
    <View style={styles.together} testID="invitation-together">
      <Text style={styles.label}>같이</Text>
      <View style={styles.chips}>
        <ConditionChips
          addName={null}
          adding={false}
          chips={chips}
          corner={null}
          disabled
          extra={<Text style={styles.count}>{`${count} / ${capacity}명`}</Text>}
          friendIds={NO_FRIENDS}
          onAdd={ignore}
          onOrigin={ignore}
          onProfile={null}
          onRemove={ignore}
          onUntil={ignore}
        />
      </View>
    </View>
  );
}

const STEP_NUMBER = 22;

const styles = StyleSheet.create({
  steps: { gap: space[1] },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    paddingVertical: space[1],
    paddingHorizontal: space[2],
    borderRadius: radius.md,
  },
  focused: { backgroundColor: color.blue50 },
  number: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: STEP_NUMBER,
    minHeight: STEP_NUMBER,
    paddingHorizontal: space[1],
    borderRadius: radius.full,
    backgroundColor: color.snuBlue,
  },
  numberLabel: { ...text.caption, color: color.onPrimary },
  words: { ...text.body, flex: 1, color: color.ink },
  together: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  label: { ...text.label, color: color.inkMuted },
  chips: { flex: 1 },
  count: { ...text.caption, alignSelf: 'center', color: color.inkMuted },
});
