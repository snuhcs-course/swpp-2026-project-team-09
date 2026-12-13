/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { Plan, PlanInput } from '@/api/assistant-types';
import type { RecruitOffer } from '@/api/recruiting-plan-types';
import { ActionRow, ChoiceGrid, color, type GridChoice, space, text } from '@/design-system';
import { droppedLine } from '@/features/assistant/dropped-line';
import { newPartyOf, partiesOf } from '@/features/assistant/row-four-inputs';
import type { PlanInvitation } from '@/features/assistant/use-plan-invitation';
import type { ShownAnswer } from '@/features/assistant/use-shown-answer';
import { type JoinFlow, useJoinFlow } from '../../party/use-join-flow';
import { type ActTold, type TellAct, useTellAct } from '../library/act-stage';
import { type RowFourActions, useRowFourActions } from './row-four-actions';
import { pressedAs } from './pressed-as';

interface RowFourButtonsProps {
  shown: ShownAnswer;
  invitation: PlanInvitation;
  busy: boolean;
  // Where the answer's actions are told, to stand in the row over the input, and the bubble they are told for (P05
  // ticket 116). None outside the answer frame.
  act?: TellAct;
  bubbleId?: number;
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
      onPress: pressedAs(
        'join',
        () => {
          flow.ask(post);
        },
        'party_find',
      ),
    },
  ];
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

// The words of an events answer's left action: the 파티 going to the event (the drawing of 2026-12-01; "파티 찾기"
// before).
export const PARTIES_WORDS = '같이 갈 파티';

interface Told {
  // The row's actions, null for none.
  row: ActTold | null;
  // "새로 모집 ›" under the list, null when it is the row's main action or there is none.
  more: Pressed | null;
}

const toldOf = (main: Pressed, busy: boolean, secondary?: Pressed): ActTold => ({
  words: main.label,
  onPress: main.onPress,
  disabled: busy || main.done === true,
  busy: main.busy === true,
  danger: false,
  forShown: true,
  ...(secondary === undefined
    ? {}
    : { secondary: { words: secondary.label, onPress: secondary.onPress, disabled: busy || secondary.done === true } }),
});

// An events Plan: "여기로", the main one, which takes it alone as "이대로 초대" makes a Plan with a Friend, and at its
// left "같이 갈 파티", which asks for the 파티 going to it; a party's Plan: its join button. "새로 모집" asks a new
// question, so it stands under the list as a row "… ›", or as the main action of an answer that has no other. A new
// party's Plan: "만들고 모집하기", which posts it as "이대로 초대" makes a meal's Quest. A 파티 answer with no Plan: the one
// "새로 모집" the main server offers (alpha S4, 2026-11-30).
function toldFor(props: RowFourButtonsProps, { actions, flow }: { actions: RowFourActions; flow: JoinFlow }): Told {
  const { shown, invitation, busy } = props;
  const { answer, plan } = shown;
  if (answer === null) {
    return { row: null, more: null };
  }
  if (plan === null) {
    const offer = answer.noPlan?.recruit;
    return { row: offer === undefined ? null : toldOf(recruitOffered(offer, shown, actions), busy), more: null };
  }
  const { input } = answer;
  if (input.kind === 'new-quest') {
    const words = invitation.sending ? '올리는 중이에요' : '만들고 모집하기';
    const onPress = pressedAs('create', invitation.invite, 'party_new');
    return { row: toldOf({ label: words, onPress }, busy), more: null };
  }
  if (input.kind !== 'events' && input.kind !== 'quests') {
    return { row: null, more: null };
  }
  const more = recruit(input, plan, shown, actions);
  if (input.kind === 'events') {
    const parties = partiesOf(plan);
    const find = {
      label: PARTIES_WORDS,
      onPress: (): void => {
        shown.change(() => parties);
      },
    };
    const onPress = pressedAs('save', invitation.invite, 'event');
    return { row: toldOf({ label: '여기로', onPress }, busy, find), more };
  }
  const [join] = joinOf(plan, flow);
  return join === undefined ? { row: toldOf(more, busy), more: null } : { row: toldOf(join, busy), more };
}

function NewParty({ shown, busy, plan }: { shown: ShownAnswer; busy: boolean; plan: Plan }): ReactElement | null {
  const cells = candidateCells(plan, shown.pendingAdd);
  return cells.length === 0 ? null : (
    <View style={styles.candidates} testID="party-candidates">
      <Text style={styles.caption}>그때 비어 있는 친구</Text>
      <ChoiceGrid choices={cells} disabled={busy} onChoose={shown.add} />
    </View>
  );
}

// What an events Plan, a party's Plan, and a new party's Plan hold besides their list (P05 ticket 116): their actions
// stand in the row over the input, told here; events and parties keep what was dropped, named once by its title with
// its reason, in faint ink, since their scene draws none of it, and "새로 모집 ›"; a new party's Plan its Friends who
// could come. Nothing for a meal's or a meet's.
export function RowFourButtons(props: RowFourButtonsProps): ReactElement | null {
  const actions = useRowFourActions();
  const flow = useJoinFlow();
  const { row, more } = toldFor(props, { actions, flow });
  useTellAct(props.act ?? null, props.bubbleId ?? 0, row);
  const { answer, plan } = props.shown;
  if (answer === null || plan === null) {
    return null;
  }
  const { input } = answer;
  if (input.kind === 'new-quest') {
    return <NewParty busy={props.busy} plan={plan} shown={props.shown} />;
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
      {more === null ? null : <ActionRow action={{ label: more.label, onPress: more.onPress, disabled: props.busy }} />}
      {flow.sheet}
    </>
  );
}

const styles = StyleSheet.create({
  candidates: { gap: space[2] },
  caption: { ...text.caption, color: color.inkMuted },
});
