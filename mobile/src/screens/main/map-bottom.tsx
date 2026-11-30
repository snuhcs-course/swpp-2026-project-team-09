/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-19  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-14  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by fyoon46
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by TaeHyun79
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-21  Opus 5.5   prompted by fyoon46
 * 2026-11-22  Opus 5.5   prompted by fyoon46
 * 2026-11-23  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, type ReactNode, useState } from 'react';
import { StyleSheet, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import { now } from '@/clock';
import { space } from '@/design-system';
import { restoreOf } from '@/features/assistant/restore';
import { nextMeal } from '@/features/dining/adapter';
import type { FirstRun } from '@/features/first-run/use-first-run';
import type { CardView } from '@/features/map/adapter';
import { useTellReady } from '../shell/ai-raised';
import { AiInput } from './ai-input';
import { sendWithKeyboardDown, useKeyboardLift } from './input-keyboard';
import { AnswerFrame } from './answer/answer-frame';
import { AnswerActionButton, answerActionOf } from './answer/plan-action';
import { AskedExamples } from './answer/asked-examples';
import { MadeQuestFrame } from './answer/made-quest-frame';
import { InvitationFrame } from './answer/invitation-frame';
import { QuestSceneFrame } from './answer/quest-scene-frame';
import { RowFourProvider } from './answer/row-four-actions';
import { BottomControls } from './bottom-controls';
import type { ChatSheetControl } from './chat-sheet';
import { LayerControls, type LayerStack } from './layers';
import { FirstRunAsk } from './first-run/first-run-ask';
import { InterestsHint } from './first-run/interests-hint';
import { KeyboardScrim } from './keyboard-scrim';
import { type AskAbout, askAbout } from './ask-about';
import { type Away, AwayLayer } from './lowered-away';
import {
  aiInputTop,
  interestsHintBottom,
  madeLineBottom,
  PAST_CHATS,
  pastChatsBottom,
  type Room,
  tutorialStartBottom,
} from './layout';
import { MadeQuestLine } from './made-quest-line';
import { mapChipOf, PastChats } from './past-chats';
import { GuideFrame } from './tutorial/guide-frame';
import type { GuideActions } from './tutorial/tutorial-guide';
import { TutorialSheet } from './tutorial/tutorial-sheet';
import { HintLine } from './answer/sheet-hint';
import { TutorialPill } from './tutorial/tutorial-pill';
import type { CardAsk } from './use-card-ask';
import type { UnaskedCards } from './use-map-view';
import { useMentionFriends } from './use-mentions';
import type { TutorialFlow } from './tutorial/use-tutorial-flow';

// Where the 새내기 가이드 is seen again, said once its pill's ✕ put it away (P06 ticket 94).
const PILL_AWAY = '내 정보에서 다시 볼 수 있어요';

// The menu panel at the meal served next, at a restaurant's section or at the top of the list.
export function openMenus(restaurant?: string): void {
  const { date, meal } = nextMeal(now());
  router.push({ pathname: '/menus', params: restaurant === undefined ? { date, meal } : { date, meal, restaurant } });
}

// What the open card and the first run's card take: the bottom, above the AI input, every kind alike (P06 ticket 77;
// a 식당's sat at the top until then). The first run's card is shown only while nothing is selected, and takes the
// bottom as a card does, as the User's own card does. `otherCard`: the first run's card or the User's own is shown.
export interface Taken {
  bottomCard: boolean;
}

export function takenBy(selected: CardView | null, otherCard = false): Taken {
  return { bottomCard: selected !== null || otherCard };
}

interface MapBottomProps {
  taken: Taken;
  onNoticeHeight: (height: number) => void;
  // The answer frame's card was laid out with this height.
  onAnswerHeight: (height: number) => void;
  // The answer's time bar was laid out with this height, 0 when it went.
  onTimeBarHeight: (height: number) => void;
  // The AI input was laid out with this height.
  onInputHeight: (height: number) => void;
  // "활성 파티": the room of the User's Party's Quest.
  onParty: () => void;
  room: Room;
  // The input and the lines over it sliding away while the AI is lowered (`useLoweredAway`), which an open card follows.
  away: Away;
  // The open card and the one attached as the chat's context (P06 ticket 85).
  cardAsk: CardAsk;
  stack: LayerStack;
  // The 새내기 가이드: its pill while `room.tutorialStart`, its list, its quests' guides and windows.
  tutorial: TutorialFlow;
  // A guide's 길찾기: the walking route to its place.
  onRoute: GuideActions['onRoute'];
  // The conversation, which the main screen holds, so that a card's button can ask the Assistant.
  chat: ChatSheetControl;
  // A received invitation, whose card stands at the bottom in place of everything else there while it is shown, and
  // the Quests made from a Plan: the first one's line over the input, and the card after inviting opened again, which
  // stands at the bottom as an invitation's does.
  unasked: UnaskedCards;
  // The first run's card to show, null while another thing takes the bottom, and the line that asks for interests.
  firstRun: Pick<FirstRun, 'card' | 'answer' | 'openInterests'>;
}

type EverydayProps = Pick<
  MapBottomProps,
  'taken' | 'onParty' | 'onNoticeHeight' | 'room' | 'stack' | 'tutorial' | 'firstRun' | 'unasked'
> & {
  keyboardUp: boolean;
  away: Away;
  // No answer and no card nobody asked for is shown. The lowered AI's layers stay while it is not, holding nothing,
  // so that they keep the style they are moved by (PR 807's review).
  everyday: boolean;
};

// The line of the first Quest made from a Plan, while the room has it, the keyboard is down and the AI is raised.
function MadeLine({
  room,
  unasked,
  keyboardUp,
  away,
  everyday,
}: Pick<EverydayProps, 'room' | 'unasked' | 'keyboardUp' | 'away' | 'everyday'>): ReactElement | null {
  const { first, openCard } = unasked.made;
  if (first === null || room.madeLine !== true || keyboardUp || away.gone || !everyday) {
    return null;
  }
  return (
    <MadeQuestLine
      bottom={madeLineBottom(room)}
      onPress={() => {
        openCard(first.quest.id);
      }}
      words={first.words}
    />
  );
}

// What the everyday map has at its bottom while no answer and no card nobody asked for is shown: the row of buttons,
// the 편의기능 button, the 새내기 가이드's pill, the first run's card and its line that asks for interests, and the line of a
// made Quest. While the AI input has the keyboard, the 새내기 가이드's pill, the first run's card and line, and the made
// Quest's line give way to the examples above it. While the AI is lowered, the row and the lines at the left go with
// its input, out of sight, sliding down with it (A04 ticket 13), and the 편의기능 button stays (A04 ticket 12).
function EverydayBottom(props: EverydayProps): ReactElement {
  const { taken, onParty, onNoticeHeight, room, stack, tutorial, firstRun, keyboardUp, away, everyday } = props;
  const { bottomCard } = taken;
  const out = away.gone || !everyday;
  // Each layer keeps the place in the order it had, so that the 편의기능 stack's scrim covers 활성 파티 as before.
  return (
    <>
      <AwayLayer away={away}>
        <BottomControls cardOpen={bottomCard || out} onActiveParty={onParty} />
      </AwayLayer>
      {bottomCard || !everyday ? null : <LayerControls stack={stack} />}
      <AwayLayer away={away}>
        {room.tutorialStart && !keyboardUp && !out ? (
          <TutorialPill bottom={tutorialStartBottom(room)} flow={tutorial} />
        ) : null}
        {tutorial.away && !out ? <HintLine bottom={tutorialStartBottom(room)} words={PILL_AWAY} /> : null}
      </AwayLayer>
      {firstRun.card === null || keyboardUp || !everyday ? null : (
        <FirstRunAsk card={firstRun.card} onAnswer={firstRun.answer} onHeight={onNoticeHeight} />
      )}
      <AwayLayer away={away}>
        {room.interestsHint && !keyboardUp && !out ? (
          <InterestsHint bottom={interestsHintBottom(room)} onPress={firstRun.openInterests} />
        ) : null}
        <MadeLine {...props} />
      </AwayLayer>
    </>
  );
}

// The 새내기 가이드's list and its quests' guides in the answer frame's two cards (`GuideFrame`), and the window of a
// quest without a guide.
function TutorialParts({
  tutorial,
  chat,
  onRoute,
  room,
  onAnswerHeight,
}: Pick<MapBottomProps, 'tutorial' | 'chat' | 'onRoute' | 'room' | 'onAnswerHeight'>): ReactElement {
  return (
    <>
      <GuideFrame flow={tutorial} onAsk={chat.chat.send} onHeight={onAnswerHeight} onRoute={onRoute} room={room} />
      <TutorialSheet flow={tutorial} />
    </>
  );
}

// The list of earlier questions takes the input's place in the answer's card, as it reaches the sheet's bottom (P04
// ticket 52); people picked in the time card leave the input where it is (P04 ticket 64). The input stays mounted, hidden, so that
// "＋ 새 대화" can put the cursor in it as the list closes. The time band moved whole hides the input but keeps its room,
// so that the card and its lanes stay under the finger.
function inputStateOf(chat: MapBottomProps['chat']): { listOpen: boolean; inputGone: boolean; inputShown: boolean } {
  const listOpen = chat.framed && chat.card.earlier.open;
  return {
    listOpen,
    inputGone: listOpen,
    inputShown: !(chat.framed && chat.answer.moving !== null),
  };
}

// What is at the bottom of the map: the everyday map's own (`EverydayBottom`), the answer frame, and the AI input. A
// card at the bottom hides the row and the button. While the keyboard is up and the input is empty, the examples stand
// above it. A message sent from the main map starts a new conversation and shows the answer frame, which hides the
// rest, and the input is its
// card's: it stays in the same place in the tree, so that it keeps the focus. While the keyboard is up, the input
// stands right above it, and a scrim under the frame, the examples and the input puts the keyboard down for a press
// anywhere else (`KeyboardScrim`). The conversation is kept while the app runs: while the frame is hidden, the chip
// "이어서 · …" over the input shows it again. A card nobody asked for, a received invitation's or a made Quest's, takes the bottom
// without the input. A 새내기 가이드 quest's guide takes the whole map while it is open, with no scrim: it has no field,
// and the input is hidden under it.
export function MapBottom(props: MapBottomProps): ReactElement {
  const { onInputHeight, room, tutorial, chat, unasked, away, cardAsk } = props;
  const { invitation, made, scene } = unasked;
  const { lift, keyboardUp } = useKeyboardLift(chat.framed);
  // The 새내기 가이드's list or guide takes the whole map; the AI input stays mounted, hidden, and keeps its draft.
  const guided = tutorial.guide !== null || tutorial.list !== null;
  // What the AI has ready, which the bar's middle counts while these lines are out of sight (A04 ticket 12).
  useTellReady((mapChipOf(chat)?.kind === 'continue' ? 1 : 0) + unasked.made.waiting);
  const cardShown = invitation.shown || made.shown !== null || scene.shown;
  const { listOpen, inputGone, inputShown } = inputStateOf(chat);
  const inputTop = inputGone ? lift : aiInputTop(room) + lift;
  const about = useAskAbout(chat, cardAsk, keyboardUp);
  const [empty, setEmpty] = useState(true);
  const mentionFriends = useMentionFriends();
  return (
    <>
      {guided ? null : (
        <FramedParts
          {...props}
          cardShown={cardShown}
          empty={empty}
          inputTop={inputTop}
          away={away}
          keyboardUp={keyboardUp}
          send={about.send}
          examples={about.examples}
        />
      )}
      <Animated.View style={[styles.inputLayer, away.style, (guided || listOpen || away.gone) && styles.gone]}>
        {inputShown && !cardShown ? (
          <AiInput
            lift={lift}
            onHeight={onInputHeight}
            focusKey={chat.started}
            placeholder={about.placeholder}
            restore={restoreOf(chat.said)}
            onSend={about.send}
            onEmpty={setEmpty}
            onFocus={cardAsk.onFocus}
            maxLength={about.maxLength}
            beside={about.beside}
            inCard={chat.framed}
            friends={mentionFriends}
          />
        ) : null}
      </Animated.View>
      <TutorialParts {...props} />
    </>
  );
}

type FramedProps = MapBottomProps & {
  cardShown: boolean;
  // The AI input holds nothing: only then do the examples stand over the keyboard.
  empty: boolean;
  inputTop: number;
  keyboardUp: boolean;
  away: Away;
  send: (text: string) => void;
  examples: AskAbout['examples'];
};

// The everyday map's bottom, the answer frame, the examples over the keyboard, and the cards nobody asked for: none of
// them while a quest's guide is open.
function FramedParts(props: FramedProps): ReactElement {
  const { chat, room, unasked, onAnswerHeight, onTimeBarHeight, cardShown, inputTop, keyboardUp, empty, away, send } =
    props;
  const { invitation, made, scene } = unasked;
  return (
    <>
      <EverydayBottom {...props} everyday={!chat.framed && !cardShown} keyboardUp={keyboardUp} />
      {keyboardUp ? <KeyboardScrim /> : null}
      <RowFourProvider control={chat}>
        <AnswerFrame
          control={chat}
          inputTop={inputTop}
          keyboardUp={keyboardUp}
          onBarHeight={onTimeBarHeight}
          onHeight={onAnswerHeight}
          room={room}
        />
      </RowFourProvider>
      <MapQuestions {...props} />
      {!chat.framed && keyboardUp && empty && !away.lowered ? (
        <AskedExamples bottom={examplesBottom(props)} examples={props.examples} onSend={send} />
      ) : null}
      {invitation.shown ? (
        <InvitationFrame invitation={invitation} onBarHeight={onTimeBarHeight} onHeight={onAnswerHeight} room={room} />
      ) : null}
      {scene.shown ? (
        <QuestSceneFrame onBarHeight={onTimeBarHeight} onHeight={onAnswerHeight} room={room} scene={scene} />
      ) : null}
      {made.shown === null ? null : (
        <MadeQuestFrame made={made.shown} onClose={made.closeCard} onHeight={onAnswerHeight} room={room} />
      )}
    </>
  );
}

// "지난 대화 N ▾" while it shows: over the input while the keyboard is up, under the examples; else at the left with
// the made Quest's line. It goes with the input while the AI is lowered.
function pastChatsAt({ chat, room, cardShown, inputTop, keyboardUp, away }: FramedProps): number | null {
  if (mapChipOf(chat) === null || cardShown || away.gone || room.pastChats !== true) {
    return null;
  }
  return keyboardUp ? inputTop + space[2] : pastChatsBottom(room);
}

function examplesBottom(props: FramedProps): number {
  const chip = props.keyboardUp ? pastChatsAt(props) : null;
  return chip === null ? props.inputTop + space[2] : chip + PAST_CHATS.height + space[2];
}

function MapQuestions(props: FramedProps): ReactElement | null {
  const bottom = pastChatsAt(props);
  const chip = mapChipOf(props.chat);
  // The layer stays while the chip goes, so that it keeps the style it is moved by (PR 807's review).
  return (
    <AwayLayer away={props.away}>
      {bottom === null || chip === null ? null : (
        <PastChats bottom={bottom} chip={chip} control={props.chat} stageHeight={props.room.stage?.height ?? null} />
      )}
    </AwayLayer>
  );
}

// At the input's right: the answer's main button while the keyboard is down. The main map has nothing there: a message
// from it starts a new conversation by itself (P04 ticket 33).
// On the main map a message always starts a new conversation; in the answer it goes on with the one on screen. The
// open or attached card is what it asks about (P06 ticket 85).
function useAskAbout(chat: ChatSheetControl, cardAsk: CardAsk, keyboardUp: boolean): AskAbout {
  const send = sendWithKeyboardDown(chat.framed ? chat.chat.send : chat.chat.sendNew);
  const screenSize = useWindowDimensions();
  const action = besideOf(chat, answerActionOf(chat), keyboardUp);
  return askAbout(chat, cardAsk, send, { action, keyboardUp, screenSize });
}

function besideOf(chat: ChatSheetControl, action: ReturnType<typeof answerActionOf>, keyboardUp: boolean): ReactNode {
  // While people are picked the main button waits for 완료 (P04 ticket 64).
  return action === null || keyboardUp || (chat.framed && chat.answer.adding) ? null : (
    <AnswerActionButton action={action} control={chat} />
  );
}

const styles = StyleSheet.create({
  inputLayer: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  gone: { display: 'none' },
});
