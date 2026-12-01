/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { AnswerLine, PlacePoint, Plan } from '@/api/assistant-types';
import type { TakenAlone } from '@/api/plan-quest-types';
import { Button, color, space, text } from '@/design-system';
import { type TellAct, useTellAct } from '../library/act-stage';
import { AnswerLines } from './answer-lines';
import { useRowFourActions } from './row-four-actions';
import { ROUTE_BUTTON } from '@/features/map/route-words';

interface TakenCardProps {
  taken: TakenAlone;
  // The Plan taken, whose Place "길찾기" guides the User to.
  plan: Plan;
  dropping: boolean;
  onAgain: () => void;
  onClose: () => void;
  // A refusal's lines, which stand in place of the card's first.
  over?: readonly AnswerLine[];
  // Where its 길찾기 · 확인 are told, for the row over the input, and the bubble they are told for (P05 ticket 116).
  act?: TellAct;
  bubbleId?: number;
}

// The Place the User walks to, null when they are there already.
function walkTo(plan: Plan): PlacePoint | null {
  return plan.parts.find(({ me }) => me)?.walkMinutes === 0 ? null : plan.place;
}

// The card of a Plan taken alone with "여기로" (boards s4 and s4b, the design's 6.3 Alone 3; board 5 of the 2026-11-22
// redesign): where the User goes and whether they will be told when to leave. Its actions stand in the row over the
// input, in two cells of one width (P05 ticket 116): "확인", the main one at the right, closes the answer; "길찾기" at
// the left starts the route guidance to the Place, and while it cannot start (off campus, or without the location) it
// is disabled with the reason in the card, in place of a toast; none when the User is there already. "다시 고르기"
// changes the question, so it stays in the card as a small text button.
export function TakenCard(props: TakenCardProps): ReactElement {
  const { taken, plan, dropping, onAgain, onClose, over = [] } = props;
  const { guide, cannotGuide } = useRowFourActions();
  const to = walkTo(plan);
  const way =
    to === null
      ? {}
      : {
          secondary: {
            words: ROUTE_BUTTON,
            onPress: (): void => {
              guide({ kind: 'guide', to });
            },
            disabled: dropping || cannotGuide !== null,
          },
        };
  useTellAct(props.act ?? null, props.bubbleId ?? 0, {
    words: '확인',
    onPress: onClose,
    disabled: dropping,
    danger: false,
    forShown: true,
    ...way,
  });
  return (
    <View style={styles.card} testID="taken-card">
      <AnswerLines lines={[...over, ...taken.lines.slice(over.length)]} refusal={over.length} />
      {to === null || cannotGuide === null ? null : <Text style={styles.why}>{cannotGuide}</Text>}
      <View style={styles.again}>
        <Button disabled={dropping} onPress={onAgain} variant="ghost">
          다시 고르기
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space[3] },
  why: { ...text.caption, color: color.inkMuted },
  again: { alignItems: 'center', marginTop: -space[2] },
});
