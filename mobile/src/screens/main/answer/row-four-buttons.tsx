/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Plan, PlanInput } from '@/api/assistant-types';
import type { RecruitOffer } from '@/api/recruiting-plan-types';
import { Button, ChoiceGrid, color, type GridChoice, space, text } from '@/design-system';
import { droppedLine } from '@/features/assistant/dropped-line';
import { newPartyOf, partiesOf } from '@/features/assistant/row-four-inputs';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { type JoinFlow, useJoinFlow } from '../../party/use-join-flow';
import { type RowFourActions, useRowFourActions } from './row-four-actions';

interface RowFourButtonsProps {
  shown: ShownAnswer;
  invitation: PlanInvitation;
  busy: boolean;
}

interface Pressed {
  label: string;
  onPress: () => void;
  done?: boolean;
  busy?: boolean;
}

// "새로 모집": a recalculation for an event, or words to the Assistant, which knows the activity a search was for.
function recruit(input: PlanInput, plan: Plan, { change }: ShownAnswer, { ask }: RowFourActions): Pressed {
  const party = newPartyOf(input, plan);
  return {
    label: '새로 모집',
    onPress: () => {
      if (party === null) {
        ask('새로 모집');
      } else {
        change(() => party);
      }
    },
  };
}

// "새로 모집" with no Plan, as the main server offers it: a Global Event's new 파티 recalculated as it gave it, or the
// activity's words to the Assistant.
function recruitOffered({ title, input }: RecruitOffer, { change }: ShownAnswer, { ask }: RowFourActions): Pressed {
  return {
    label: '새로 모집',
    onPress: () => {
      if (input === undefined) {
        ask(`${title} 새로 모집`);
      } else {
        change(() => input);
      }
    },
  };
}

// A party's Plan's "참여하기" or "참여 신청", which asks with the join confirmation and joins in place.
function joinOf(plan: Plan, flow: JoinFlow): Pressed[] {
  if (plan.quest === undefined) {
    return [];
  }
  const post = flow.postOf(plan.quest);
  return [
    {
      ...flow.stateOf(post),
      onPress: () => {
        flow.ask(post);
      },
    },
  ];
}

// An events Plan's "여기로", which takes it alone as "이대로 초대" makes a Plan with a Friend and is the main one,
// "파티 찾기", which asks for the 파티 going to it, and "새로 모집"; a party's Plan's join button and "새로 모집". Each is
// four letters at most, so that three fit one row on one line each.
function pressesOf(
  input: PlanInput,
  plan: Plan,
  props: RowFourButtonsProps,
  { actions, flow }: { actions: RowFourActions; flow: JoinFlow },
): Pressed[] {
  const { shown, invitation } = props;
  if (input.kind === 'events') {
    const parties = partiesOf(plan);
    return [
      { label: '여기로', onPress: invitation.invite },
      {
        label: '파티 찾기',
        onPress: () => {
          shown.change(() => parties);
        },
      },
      recruit(input, plan, shown, actions),
    ];
  }
  return [...joinOf(plan, flow), recruit(input, plan, shown, actions)];
}

// The Friends free then who are not in a new party, each with the line of their day; a press adds one.
function candidateCells(plan: Plan, pending: string | null): GridChoice[] {
  return (plan.candidates ?? []).map(({ userId, name, line }) => {
    const named = `${name} · `;
    const day = line.startsWith(named) ? line.slice(named.length) : line;
    const busy = userId === pending;
    const value = busy ? '넣는 중' : '';
    return {
      key: userId,
      name,
      sub: day,
      value,
      faint: false,
      label: `${name}, ${day}, ${busy ? value : '추가'}`,
      busy,
    };
  });
}

function NewParty({ shown, invitation, busy, plan }: RowFourButtonsProps & { plan: Plan }): ReactElement {
  const cells = candidateCells(plan, shown.pendingAdd);
  return (
    <>
      {cells.length === 0 ? null : (
        <View style={styles.candidates} testID="party-candidates">
          <Text style={styles.caption}>그때 비어 있는 친구</Text>
          <ChoiceGrid choices={cells} disabled={busy} onChoose={shown.add} />
        </View>
      )}
      <Button disabled={busy} full onPress={invitation.invite}>
        {invitation.sending ? '올리는 중이에요' : '만들고 모집하기'}
      </Button>
    </>
  );
}

// A row of cells of one width, each word on one line, the first the main one.
function Cells({ presses, busy }: { presses: Pressed[]; busy: boolean }): ReactElement {
  return (
    <View style={styles.row} testID="row-four-buttons">
      {presses.map(({ label, onPress, done, busy: pressing }, index) => (
        <View key={label} style={styles.cell} testID="row-four-cell">
          <Button
            busy={pressing}
            disabled={busy || done === true}
            full
            onPress={onPress}
            size="cell"
            variant={index === 0 ? 'primary' : 'secondary'}
          >
            {label}
          </Button>
        </View>
      ))}
    </View>
  );
}

// The buttons of an events Plan, a party's Plan, and a new party's Plan, in a row of cells of one width, events and
// parties after what was dropped, named once by its title with its reason, in faint ink, since their scene draws none of it; a new party's Plan
// has its Friends who could come and "만들고 모집하기", which posts it as "이대로 초대" makes a meal's Quest. A 파티 answer
// with no Plan has the one "새로 모집" the main server offers (alpha S4, 2026-11-30). Nothing for a meal's or a meet's.
export function RowFourButtons(props: RowFourButtonsProps): ReactElement | null {
  const actions = useRowFourActions();
  const flow = useJoinFlow();
  const { answer, plan } = props.shown;
  if (answer === null) {
    return null;
  }
  if (plan === null) {
    const offer = answer.noPlan?.recruit;
    return offer === undefined ? null : (
      <Cells busy={props.busy} presses={[recruitOffered(offer, props.shown, actions)]} />
    );
  }
  const { input } = answer;
  if (input.kind === 'new-quest') {
    return <NewParty {...props} plan={plan} />;
  }
  if (input.kind !== 'events' && input.kind !== 'quests') {
    return null;
  }
  return (
    <>
      {answer.dropped.map(droppedLine).map((line, index) => (
        <Text key={`${String(index)}:${line}`} style={styles.caption}>
          {line}
        </Text>
      ))}
      <Cells busy={props.busy} presses={pressesOf(input, plan, props, { actions, flow })} />
      {flow.sheet}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space[2] },
  cell: { flex: 1, minWidth: 0 },
  candidates: { gap: space[2] },
  caption: { ...text.caption, color: color.inkMuted },
});
