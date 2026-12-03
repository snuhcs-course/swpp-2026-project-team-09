/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useEffect, useEffectEvent, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { LookupAction, LookupCard } from '@/api/lookup-types';
import type { Place } from '@/api/types';
import { ActionRow, Button, ButtonRow, color, kindTone, RoundIcon, type RowAction, space, text } from '@/design-system';
import { useTapAnswer } from '@/features/assistant/use-tap-answer';
import { cardId } from '@/features/map/adapter';
import { CardFacts } from './card-facts';
import { CardFrame, CloseButton } from './card';
import type { ChatSheetControl } from './chat-sheet';
import { placeWords } from './my-card';
import { type PlanAction, usePlanAsk } from './use-plan-ask';
import type { MainRoute } from './use-route';
import type { Selection } from './use-selection';
import { FAILURE } from './answer/line-types';
import { ROUTE_BUTTON } from '@/features/map/route-words';
import { targetOfGuide } from '@/features/map/route-target';
import { usePressShown } from '@/telemetry/press-timing';

type GuideAction = Extract<LookupAction, { kind: 'guide' }>;

interface PlaceCardProps {
  place: Place;
  selection: Selection;
  chat: ChatSheetControl;
  route: MainRoute;
  onHeight: (height: number) => void;
}

// Every `plan` button: the frame draws a meal's answer, and those of events and parties ("행사 보기", "같이 갈 파티").
function shownPlans(actions: readonly LookupAction[]): PlanAction[] {
  return actions.filter((action): action is PlanAction => action.kind === 'plan');
}

function Head({
  title,
  subtitle,
  onClose,
}: {
  title: string;
  subtitle: string | null;
  onClose: () => void;
}): ReactElement {
  return (
    <View style={styles.head}>
      <RoundIcon fill={kindTone.party.soft} icon="pin" ink={kindTone.party.ink} />
      <View style={styles.titles}>
        <Text accessibilityRole="header" numberOfLines={2} style={styles.title}>
          {title}
        </Text>
        {subtitle === null ? null : <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      <CloseButton onClose={onClose} />
    </View>
  );
}

interface ButtonsProps {
  actions: readonly LookupAction[];
  plan: ReturnType<typeof usePlanAsk>;
  onGuide: (action: GuideAction) => void;
}

// The card's actions by the card button rules (2026-12-01): the first `plan` is the main one, filled on the right,
// the second the outlined one on the left, and each after them a row of the card. "길찾기" is `onRoute`, the link at the
// end of the place line, beside a plan, and the card's one button without one.
export function placeActions(
  actions: readonly LookupAction[],
  { plan, onGuide }: Pick<ButtonsProps, 'plan' | 'onGuide'>,
): { main: RowAction | null; other: RowAction | null; rows: RowAction[]; onRoute?: () => void } {
  const guideAction = actions.find((action): action is GuideAction => action.kind === 'guide');
  const plans = shownPlans(actions).map((action): RowAction => ({
    label: action.label,
    busy: plan.asked === action.label,
    disabled: plan.asking && plan.asked !== action.label,
    onPress: () => {
      plan.ask(action);
    },
  }));
  const guide: RowAction[] =
    guideAction === undefined
      ? []
      : [
          {
            label: ROUTE_BUTTON,
            onPress: () => {
              onGuide(guideAction);
            },
          },
        ];
  // 길찾기 stands at the end of the place line beside a plan (P06 ticket 144), and is the button only of a building with
  // nothing else to do.
  const [main = null, other = null, ...rows] = plans.length === 0 ? guide : plans;
  const onRoute = plans.length === 0 ? undefined : guide[0]?.onPress;
  return { main, other, rows, ...(onRoute === undefined ? {} : { onRoute }) };
}

function Buttons({ main, other, rows }: Omit<ReturnType<typeof placeActions>, 'onRoute'>): ReactElement {
  return (
    <>
      {rows.map((action) => (
        <ActionRow action={action} key={action.label} />
      ))}
      <ButtonRow main={main} other={other} />
    </>
  );
}

interface AnsweredProps extends ButtonsProps {
  card: LookupCard;
  onFriend: (userId: string) => void;
}

// The card as the main server wrote it: the facts, the note in the Quest colour, and the buttons. Only what the card
// gives is drawn. Its chips ("09:30 수업까지") and their basis are left out (P06 ticket 92): the Assistant's answers
// carry them.
function Answered({ card, onFriend, actions, plan, onGuide }: AnsweredProps): ReactElement {
  const { onRoute, ...row } = placeActions(actions, { plan, onGuide });
  return (
    <>
      <CardFacts facts={card.facts} onFriend={onFriend} {...(onRoute === undefined ? {} : { onRoute })} />
      {card.note === null ? null : <Text style={styles.note}>{card.note}</Text>}
      <Buttons {...row} />
    </>
  );
}

// The way's row while it is asked: its own navigation icon and "…" where the words will be.
const WAITING_FACTS: LookupCard['facts'] = [{ icon: 'route', text: '…', strong: false, userId: null }];

// While the card is asked, and after a failure, as row 8 words it. Asked, it draws its real parts, not a room kept for
// them (the owner's design, 2026-12-02): the way's row with "…" and 길찾기 in its place, the rows of a plain building, so
// that nothing moves when that answer comes; a press on 길찾기 is held until the answer can route it. A screen reader
// hears "보는 중이에요" on the row, as a progress bar, which Android announces.
export function NotYet({
  failed,
  onRetry,
  onRoute,
}: {
  failed: boolean;
  onRetry: () => void;
  onRoute: () => void;
}): ReactElement {
  if (failed) {
    return (
      <View style={styles.notYet}>
        <Text style={styles.failed}>답을 가져오지 못했어요</Text>
        <Button onPress={onRetry} variant="secondary">
          다시 시도
        </Button>
      </View>
    );
  }
  return (
    <>
      <View
        accessibilityLabel="보는 중이에요"
        accessibilityLiveRegion="polite"
        accessibilityRole="progressbar"
        accessible
      >
        <CardFacts facts={WAITING_FACTS} />
      </View>
      <ButtonRow main={{ label: ROUTE_BUTTON, onPress: onRoute }} other={null} />
    </>
  );
}

// A press on 길찾기 before the answer came: held, and routed once the answer gives its way.
function useHeldRoute(
  actions: readonly LookupAction[] | null,
  guide: (action: GuideAction) => void,
): { hold: (on: boolean) => void } {
  const [held, setHeld] = useState(false);
  const route = useEffectEvent(guide);
  useEffect(() => {
    const action = actions?.find((one): one is GuideAction => one.kind === 'guide');
    if (held && action !== undefined) {
      setHeld(false);
      route(action);
    }
  }, [held, actions]);
  return { hold: setHeld };
}

// The card of a building pressed on the everyday map (P02 ticket 22): the Place's name while the main server is
// asked, with the waiting dots ("보는 중이에요"), then its card. A failure says so, with "다시 시도". A Friend's line opens that
// Friend's card, "길찾기" starts the route guidance and closes the card, and a `plan` button opens its answer in
// the frame.
export function PlaceCard({ place, selection, chat, route, onHeight }: PlaceCardProps): ReactElement {
  const tap = useTapAnswer({ kind: 'place', placeId: place.id });
  const card = tap.answer?.card ?? null;
  usePressShown('map-tap', tap.answer !== null, 'place-card');
  const title = card?.title ?? placeWords(place);
  const plan = usePlanAsk(chat.chat.addRecalculated, title);
  // The card stays: the way is drawn above it, and goes with it (P06-189).
  const guide = (action: GuideAction): void => {
    route.routeTo(targetOfGuide(action));
  };
  const held = useHeldRoute(tap.answer?.actions ?? null, guide);
  const setHeld = held.hold;
  return (
    <CardFrame onHeight={onHeight}>
      <Head
        onClose={selection.close}
        subtitle={card === null ? (place.number === null ? null : place.name) : card.subtitle}
        title={title}
      />
      {tap.answer === null ? (
        <NotYet
          failed={tap.failed}
          onRetry={tap.retry}
          onRoute={() => {
            setHeld(true);
          }}
        />
      ) : (
        <Answered
          actions={tap.answer.actions}
          card={tap.answer.card}
          onFriend={(userId) => {
            selection.select(cardId.friend(userId));
          }}
          onGuide={guide}
          plan={plan}
        />
      )}
    </CardFrame>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  titles: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
  title: { ...text.title, color: color.ink },
  subtitle: { ...text.caption, color: color.inkMuted },
  notYet: { alignItems: 'flex-start', gap: space[2] },
  status: { ...text.body, color: color.inkMuted },
  // A failure, as every failure line is (P01 ticket 19).
  failed: FAILURE,
  note: { ...text.body, color: kindTone.party.ink },
});
