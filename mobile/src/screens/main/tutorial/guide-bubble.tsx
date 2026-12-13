/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import type { TutorialAction, TutorialGuide, TutorialKind, TutorialStep } from '@/api/tutorial-types';
import { color, font, Glass, Icon, iconOrFlag, radius, space, tutorialTone } from '@/design-system';
import { type GuidePosition, isChoosing, stepAt, stepsOf } from '@/features/tutorial/guide';
import { Chips } from './guide-facts';
import { About, LinkButton, Rows, Spots } from './guide-parts';
import { CardFacts } from '../card-facts';
import { ROUTE_BUTTON } from '@/features/map/route-words';

const KIND_TILE = 44;

export interface BubbleProps {
  guide: TutorialGuide;
  position: GuidePosition;
  // 길찾기 to the step's place, or its spot's: "길찾기 ›" at the end of its place line (P06 ticket 146).
  onRoute: () => void;
  // Where the step's first line ends in the body, and where the body starts, for the sheet's low (`lowEnd`).
  onFirstLine?: (end: number) => void;
  onBodyTop?: (top: number) => void;
  onKind: (kind: string) => void;
  onSpot: (spot: number) => void;
}

// A kind to choose: its icon, its title and the places on its way.
function KindOption({ kind, onPress }: { kind: TutorialKind; onPress: () => void }): ReactElement {
  return (
    <Pressable accessibilityLabel={kind.title} accessibilityRole="button" onPress={onPress}>
      <Glass level="inner" style={styles.kind}>
        <View style={styles.kindTile}>
          <Icon color={color.snuBlue} name={iconOrFlag(kind.icon)} size={22} />
        </View>
        <View style={styles.kindWords}>
          <Text style={styles.kindTitle}>{kind.title}</Text>
          <View style={styles.route}>
            {kind.route.map((stop, at) => (
              <View key={stop} style={styles.routeStop}>
                {at === 0 ? null : <Text style={styles.routeArrow}>→</Text>}
                <Text style={styles.routeWords}>{stop}</Text>
              </View>
            ))}
          </View>
        </View>
        <Icon color={tutorialTone.faint} name="chevronRight" size={20} />
      </Glass>
    </Pressable>
  );
}

// The step's number and title, with 선택 for a step the User may leave out.
// The step's title, with 선택 for a step the User may leave out. Its number is the tab's, so it has none; and over
// tabs it shows only when it says more than its tab (the audit of 2026-11-30).
function StepHead({ step }: { step: TutorialStep }): ReactElement {
  return (
    <View style={styles.head}>
      <Text style={styles.title}>{step.title}</Text>
      {step.optional === true ? <Text style={styles.optional}>선택</Text> : null}
    </View>
  );
}

// What a step shows of its facts and its buttons: those of the spot shown for a step with several.
function placeOfStep(
  step: TutorialStep,
  spot: number,
): { chips: TutorialStep['chips']; actions: readonly TutorialAction[] } {
  const shown = step.spots?.[Math.max(0, Math.min(step.spots.length - 1, spot))];
  if (shown !== undefined) {
    const route: TutorialAction[] = shown.place === undefined ? [] : [{ kind: 'route', words: ROUTE_BUTTON }];
    return { chips: shown.chips, actions: route };
  }
  const actions = step.actions ?? [];
  // A step at a place always offers 길찾기 (the audit of 2026-11-30): after its own buttons when it has none for it.
  const routed = step.place === undefined || actions.some(({ kind }) => kind === 'route');
  return { chips: step.chips, actions: routed ? actions : [...actions, { kind: 'route', words: ROUTE_BUTTON }] };
}

// The words of a step's place line: its name and its building line, or its spot's, whatever the step's head says.
function placeWordsOf(step: TutorialStep, spot: number): string {
  const shown = step.spots?.[Math.max(0, Math.min(step.spots.length - 1, spot))] ?? step;
  return [shown.name, shown.sub].filter((words) => words !== undefined && words !== '').join(' · ');
}

// A step's place line: the map cards' own (`CardFacts`, #946), the pin, the place's name and building, and "길찾기 ›"
// at its end, in the app's navy and never the guide's rose (the user's words of 2026-12-01, P06 ticket 146). None at a
// step without a place.
function PlaceLine({ words, onRoute }: { words: string; onRoute: (() => void) | undefined }): ReactElement {
  return (
    <View testID="guide-place">
      <CardFacts
        facts={[{ icon: 'pin', text: words, strong: false, userId: null }]}
        {...(onRoute === undefined ? {} : { onRoute })}
      />
    </View>
  );
}

// The step's first line, the place line or else its head, whose end the sheet's low ends on (`FrameCardProps.lowEnd`),
// so that no row under it shows cut by the footer.
function FirstLine({ children, onEnd }: { children: ReactElement; onEnd?: (end: number) => void }): ReactElement {
  return (
    <View
      onLayout={({ nativeEvent }) => {
        onEnd?.(nativeEvent.layout.y + nativeEvent.layout.height);
      }}
      testID="guide-first-line"
    >
      {children}
    </View>
  );
}

function StepBody(props: BubbleProps & { step: TutorialStep }): ReactElement {
  const { guide, position, onSpot, onRoute, onFirstLine, step } = props;
  const tabbed = stepsOf(guide, position.kind).length > 1;
  const { chips, actions } = placeOfStep(step, position.spot);
  const routed = actions.some(({ kind }) => kind === 'route');
  const words = placeWordsOf(step, position.spot);
  // Without a way there it still says where the step is, with no 길찾기 (#967's review).
  const place = words === '' ? null : <PlaceLine onRoute={routed ? onRoute : undefined} words={words} />;
  const head = tabbed && step.title === step.tab && step.optional !== true ? null : <StepHead step={step} />;
  const first = place ?? head;
  const facts = chips === undefined || chips.length === 0 ? null : <Chips chips={chips} />;
  // The low sheet shows the place line first (P06 ticket 120); a spot's facts follow the spots, as they are the shown
  // spot's.
  const spotted = step.spots !== undefined;
  return (
    <>
      {head === null || place === null ? null : head}
      {first === null ? null : (
        // Laid out again at each step and spot, so that its end is told for it even where its frame is the same
        // (#967's review).
        <FirstLine key={`${position.kind ?? ''}:${String(position.step)}:${String(position.spot)}`} onEnd={onFirstLine}>
          {first}
        </FirstLine>
      )}
      {spotted ? null : facts}
      {step.link === undefined ? null : <LinkButton url={step.link.url} words={step.link.words} />}
      {step.spots === undefined ? null : <Spots onPick={onSpot} shown={position.spot} spots={step.spots} />}
      {step.rows === undefined ? null : <Rows rows={step.rows} />}
      {spotted ? facts : null}
    </>
  );
}

// The buttons of the step shown, or of its spot: none while a kind is to be chosen. They stand over the sheet's bottom
// (`GuideItemActions`), not in what scrolls (P06 ticket 94).
export function stepActionsOf(guide: TutorialGuide, position: GuidePosition): readonly TutorialAction[] {
  const shown = isChoosing(guide, position.kind) ? null : stepAt(guide, position);
  return shown === null ? [] : placeOfStep(shown.step, position.spot).actions;
}

// What a quest's guide says in the sheet (P06 ticket 94), which scrolls as the sheet does: the guide's paragraphs and
// the kinds to choose from, or the step shown with its place, its facts, its link, its spots and its rows, and its
// paragraphs after them, so that the low sheet shows the place (P06 ticket 120).
export function GuideBody(props: BubbleProps): ReactElement | null {
  const { guide, position, onKind, onBodyTop } = props;
  const choosing = isChoosing(guide, position.kind);
  const shown = stepAt(guide, position);
  const about = shown?.step.about ?? guide.about;
  return (
    <View
      onLayout={({ nativeEvent }) => {
        onBodyTop?.(nativeEvent.layout.y);
      }}
      style={styles.content}
      testID="guide-body"
    >
      {about === undefined || !choosing ? null : <About paragraphs={about} />}
      {choosing
        ? (guide.kinds ?? []).map((kind) => (
            <KindOption
              key={kind.key}
              kind={kind}
              onPress={() => {
                onKind(kind.key);
              }}
            />
          ))
        : null}
      {!choosing && shown !== null ? <StepBody {...props} step={shown.step} /> : null}
      {about === undefined || choosing ? null : <About paragraphs={about} />}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { gap: 10 },
  kind: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    padding: space[3],
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: radius.lg,
  },
  kindTile: {
    alignItems: 'center',
    justifyContent: 'center',
    width: KIND_TILE,
    height: KIND_TILE,
    borderRadius: radius.md,
    backgroundColor: color.blue50,
  },
  kindWords: { flex: 1, gap: space[1] },
  kindTitle: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: color.ink },
  route: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space[1] },
  routeStop: { flexDirection: 'row', alignItems: 'center', gap: space[1] },
  routeArrow: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16, color: tutorialTone.faint },
  routeWords: {
    overflow: 'hidden',
    paddingVertical: 1,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    backgroundColor: color.surfaceSubtle,
    fontFamily: font.semiBold,
    fontSize: 12,
    lineHeight: 16,
    color: color.inkMuted,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: space[2] },
  title: { flex: 1, fontFamily: font.bold, fontSize: 17, lineHeight: 24, color: color.ink },
  optional: {
    overflow: 'hidden',
    paddingVertical: 2,
    paddingHorizontal: space[2],
    borderRadius: radius.sm,
    backgroundColor: color.surfaceSunken,
    fontFamily: font.bold,
    fontSize: 11,
    lineHeight: 16,
    color: color.inkMuted,
  },
});
