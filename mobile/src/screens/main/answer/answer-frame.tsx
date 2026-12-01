/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-18  Opus 5.5   prompted by fyoon46
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-24  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { useIsFocused } from 'expo-router';
import { type ReactElement, useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Reanimated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { dismissKeyboard } from '@/hooks/use-keyboard-height';
import { stepShowsCard } from '@/features/assistant/step-choice';
import { turnOf } from '@/features/assistant/turn';
import { lastReply } from '@/features/assistant/use-shown-answer';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { shownParts } from '../library/chat-library-cards';
import type { CardActions } from '../chat-cards';
import { useCardActions } from '../chat-card-actions';
import type { ChatSheetControl } from '../chat-sheet';
import { FriendProfileOver, useProfileOver } from '../friend-profile';
import type { Room } from '../layout';
import { answerStepDrawn } from '../step-press';
import { AnswerCaption } from './answer-caption';
import { useCardTop } from './card-top';
import { CaptionQuestions, type QuestionsOpen, Typing } from './card-questions';
import { useAnswerRaising } from './card-state';
import { KeptCards } from './kept-scene';
import { SlotHeld } from './sentence-slot';
import { WaitingReply } from './failed-and-waiting';
import { CONTENT_TOP, contentMaxOf, FrameCard } from './frame-card';
import { barRoomOver } from './frame-card-parts';
import { MarkCard } from './mark-card';
import { PickTimeSheet } from './pick-time-sheet';
import { LeaveRow } from './leave-button';
import { MarkRows } from './mark-rows';
import { MadeMarkCard } from './made-mark-card';
import type { Raising } from './raise-handle';
import { TopBar } from './answer-top-card';
import { barOf, onScreenOf } from './reply-words';
import { OpenPart } from './open-part';
import { OldTurnLine } from './old-turn-line';
import { SheetLinkContext, useSheetLink } from './sheet-link';
import { useTimeCardSkips } from './time-card-skips';
import { type BandFocus, useBandFocus } from './use-corrections';

interface AnswerCardProps {
  control: ChatSheetControl;
  cardActions: CardActions;
  // From the stage's bottom to a little above the bar's top: the room the card keeps for the bar.
  barRoom: number;
  // The stage's height, null until it is laid out.
  stageHeight: number | null;
  keyboardUp: boolean;
  onHeight: (height: number) => void;
  onClose: () => void;
  raising: Raising;
  focus: BandFocus;
  // The bar of several requests' height with the Plan's bar under it, while it stands at the top; else 0.
  stepsTop: number;
  // The conversation's questions, opened in the card by its caption.
  list: QuestionsOpen;
}

// The card at the bottom: what was asked as a small caption on top (rule 5 of the 2026-11-22 redesign), then the turn's
// bubbles without a bubble around them, each under its steps when it answered several requests, or the dots with 그만
// in their place, then the room of the bar. A press on the caption opens the conversation's questions in the card. While
// the keyboard is up, the questions and the turn's follow-ups stand above the input in place of its content, unless the
// card is raised (board 6).
function AnswerCard(props: AnswerCardProps): ReactElement {
  const { control, barRoom, stageHeight, keyboardUp, onHeight, onClose, raising, stepsTop, list } = props;
  const skippedLine = useTimeCardSkips(control);
  const card = { barRoom, onHeight, raising, stageHeight, stepsTop, skippedLine };
  const typing = keyboardUp && raising.level === 'low';
  const top = useCardTop(control, raising, list, { onClose });
  const { waiting } = control.chat;
  const contentMax = contentMaxOf(stageHeight, barRoom);
  return (
    <FrameCard
      {...card}
      {...top}
      chip={typing ? null : <AnswerCaption control={control} listOpen={list.open} onList={list.toggle} />}
      // While typing, low shows the content whole up to the middle step.
      fit={typing}
      atTop={control.pick.place !== null}
      layer={control.answer.menuFor}
      layerOf={control.answer.answer}
      hold={waiting}
      testID="answer-card"
    >
      {typing ? (
        <Typing control={control} />
      ) : list.open ? (
        <CaptionQuestions control={control} list={list} />
      ) : (
        <OpenAnswer {...props} room={contentMax === null ? null : contentMax - CONTENT_TOP} />
      )}
      {typing || list.open ? null : (
        // Under the turn's words: the sentence slot comes first, then the kept card's ticket (P01 ticket 20).
        <SlotHeld value={slotHeld(control)}>
          <KeptCards cardActions={props.cardActions} control={control} />
        </SlotHeld>
      )}
    </FrameCard>
  );
}

// Whether the slot holds the latest turn's words or the waiting dots (P01 ticket 20).
function slotHeld({ chat }: ChatSheetControl): boolean {
  return chat.waiting || (turnOf(chat.bubbles)?.after.some(({ text }) => text !== '') ?? false);
}

// A booking on the map alone says its own sentence in its card in place of the reply's words, lowered, raised, and
// booked (P01 ticket 03), and so does a seat card of several requests while its step is chosen (P03 ticket 23); a study
// answer's 관정관 opened its reply's words, which hold the ticket (P10 ticket 27).
function dockedBubble({ booking, steps, activeStep }: ChatSheetControl): number | null {
  const alone = booking !== null && stepShowsCard(steps, activeStep, booking.card.key);
  return alone && booking.inPlan !== true ? booking.bubbleId : null;
}

// The open card's content: the turn's bubbles, each under its steps, and the dots with 그만 while a reply is on its way.
function OpenAnswer(props: AnswerCardProps & { room: number | null }): ReactElement {
  const { control } = props;
  const { bubbles, waiting } = control.chat;
  const docked = dockedBubble(control);
  const turn = turnOf(bubbles);
  const after = turn?.after ?? [];
  return (
    <>
      <OldTurnLine control={control} />
      {shownParts(after).map((bubble) => (
        <OpenPart key={bubble.id} {...props} after={after} bubble={bubble} docked={docked} />
      ))}
      {waiting ? <WaitingReply onStop={control.chat.stop} /> : <LeaveRow control={control} />}
      {/* Here, outside the turn's bubbles, the time's wheel slides down also when a time is sent (P06 ticket 35). */}
      <PickTimeSheet offer={control.pick.time} onClose={control.pick.stop} onPick={control.pick.chooseTime} />
    </>
  );
}

interface FramedProps {
  control: ChatSheetControl;
  barRoom: number;
  // The stage's height, null until it is laid out: the card takes at most about half of it.
  stageHeight: number | null;
  keyboardUp: boolean;
  onHeight: (height: number) => void;
  // The time bar's height, 0 while there is none.
  onBarHeight: (height: number) => void;
  stage: Room['stage'];
}

interface OpenMarkProps {
  control: ChatSheetControl;
  stage: Room['stage'];
  focus: BandFocus;
  onClose: () => void;
}

// The card of the mark pressed on the map, while one is open and the keyboard is down: a mark of the Plan on screen,
// the step of several requests shown as its answer's Plan included (P03 ticket 26), or the flag of a Proposal or a
// booking on screen (`MadeMarkCard`).
function OpenMark({ control, stage, focus, onClose }: OpenMarkProps): ReactElement | null {
  const { mark, closeMark, answer: shown } = control;
  if (
    mark !== null &&
    stage !== null &&
    !answerStepDrawn(control) &&
    (control.proposal !== null || control.booking !== null || control.cards !== null)
  ) {
    return <MadeMarkCard control={control} mark={mark} stage={stage} />;
  }
  if (mark === null || stage === null || shown.answer === null || shown.plan === null) {
    return null;
  }
  return (
    <MarkCard beside={mark.id.startsWith('answer:person:')} mark={mark} onClose={closeMark} stage={stage}>
      <MarkRows
        answer={shown.answer}
        focus={focus}
        id={mark.id}
        onClose={onClose}
        onDone={closeMark}
        plan={shown.plan}
        shown={shown}
      />
    </MarkCard>
  );
}

// The bar's height while it is shown, told to the screen for the camera's fit; 0 while there is none. The card's high
// hangs on it only under the bar of several requests (`card-caps.ts`).
function useBarHeight(
  shown: boolean,
  onBarHeight: (height: number) => void,
): { height: number; onHeight: (height: number) => void } {
  const [height, setHeight] = useState(0);
  const told = shown ? height : 0;
  useEffect(() => {
    onBarHeight(told);
  }, [told, onBarHeight]);
  return { height: told, onHeight: setHeight };
}

// The frame itself: the time bar at the top when the answer has a time, "←" as a round button over the map at the top
// left, under the bar when there is one, and one card at the bottom with what was asked as its caption and the reply over the input (the
// 2026-11-22 redesign). "←", Android's back button, and dragging the card down, docked or lowered, hide the frame and keep
// the conversation, a reply on its way included. A Friend's profile opened from the card stands
// over it until a new reply; while it is shown, the back button hides it alone. This handler is the only one, and
// listens only while the main screen is in front, so a screen pushed from the profile goes back to it. Back takes away
// one layer per press (`backOf`); a drag only changes the card's height or closes the answer (P04 ticket 63).
function Framed(props: FramedProps): ReactElement {
  const { control, barRoom, stageHeight, keyboardUp, onHeight, onBarHeight, stage } = props;
  const { chat, leaving, hide } = control;
  const close = useCallback((): void => {
    dismissKeyboard();
    hide();
  }, [hide]);
  const profile = useProfileOver(lastReply(chat.bubbles)?.id ?? null);
  const profileShown = profile.friend !== null && !keyboardUp;
  const past = useSharedValue(0);
  const faded = useAnimatedStyle(() => ({ opacity: past.value === 1 ? FADED : 1 }));
  const { raising, list, back } = useAnswerRaising(control, close, past);
  useBackToClose(useIsFocused(), profileShown ? profile.hide : back, { edge: false });
  const { actions, sheets } = useCardActions(chat, leaving);
  const focus = useBandFocus();
  // A booked seat has no bar: "←" stands at the top (P01 ticket 04).
  const drawnBar = (control.booking !== null && !control.booking.booked) || control.steps !== null;
  const barShown = !keyboardUp && (drawnBar || barOf(chat.bubbles, onScreenOf(control)) !== null);
  const bar = useBarHeight(barShown, onBarHeight);
  const link = useSheetLink(raising);
  return (
    <FriendProfileOver keyboardUp={keyboardUp} profile={profile}>
      <SheetLinkContext value={link}>
        <Reanimated.View style={[styles.top, faded]}>
          {barShown ? <TopBar control={control} focus={focus} onClose={close} onHeight={bar.onHeight} /> : null}
        </Reanimated.View>
        <AnswerCard
          barRoom={barRoom}
          cardActions={actions}
          control={control}
          focus={focus}
          keyboardUp={keyboardUp}
          list={list}
          onClose={close}
          onHeight={onHeight}
          raising={raising}
          stageHeight={stageHeight}
          stepsTop={control.steps === null ? 0 : bar.height}
        />
      </SheetLinkContext>
      {keyboardUp ? null : <OpenMark control={control} focus={focus} onClose={close} stage={stage} />}
      {sheets}
    </FriendProfileOver>
  );
}

interface AnswerFrameProps {
  control: ChatSheetControl;
  // The AI input's top, from the stage's bottom.
  inputTop: number;
  keyboardUp: boolean;
  onHeight: (height: number) => void;
  onBarHeight: (height: number) => void;
  room: Room;
}

// The answer frame over the map while the conversation holds something and the frame was not left.
export function AnswerFrame(props: AnswerFrameProps): ReactElement | null {
  const { control, inputTop, keyboardUp, onHeight, onBarHeight, room } = props;
  return control.framed ? (
    <Framed
      barRoom={barRoomOver(inputTop)}
      control={control}
      keyboardUp={keyboardUp}
      onBarHeight={onBarHeight}
      onHeight={onHeight}
      stage={room.stage}
      stageHeight={room.stage?.height ?? null}
    />
  ) : null;
}

// "←" and the bar's opacity while the card is dragged past the close point.
const FADED = 0.35;

const styles = StyleSheet.create({
  // "←" and the bar, which fade while the card is dragged down to close (P04 ticket 12).
  top: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
});
