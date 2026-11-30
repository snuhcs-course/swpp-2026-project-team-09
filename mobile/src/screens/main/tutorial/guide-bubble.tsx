/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { RoundGlyph } from '@/design-system/round-number';
import type { TutorialAction, TutorialGuide, TutorialKind, TutorialStep } from '@/api/tutorial-types';
import {
  color,
  font,
  Glass,
  Icon,
  iconOrFlag,
  radius,
  space,
  type TutorialCategoryTone,
  tutorialTone,
} from '@/design-system';
import { type GuidePosition, isChoosing, stepAt } from '@/features/tutorial/guide';
import { Chips } from './guide-facts';
import { Actions, type PrimaryAction } from './guide-actions';
import { About, LinkButton, Rows, Spots } from './guide-parts';
import { ROUTE_BUTTON } from '@/features/map/route-words';

const NUMBER = 26;
const KIND_TILE = 44;

export interface BubbleProps {
  guide: TutorialGuide;
  position: GuidePosition;
  tone: TutorialCategoryTone;
  onKind: (kind: string) => void;
  onSpot: (spot: number) => void;
  // 길찾기 of the step, or of the spot shown.
  onRoute: () => void;
  onAsk: (words: string) => void;
  // 퀘스트에 넣기, the last cell of the step's buttons, or of its own under the kinds (P06 ticket 94).
  primary?: PrimaryAction;
}

// A kind to choose: its icon, its title and the places on its way.
function KindOption({
  kind,
  tone,
  onPress,
}: {
  kind: TutorialKind;
  tone: TutorialCategoryTone;
  onPress: () => void;
}): ReactElement {
  return (
    <Pressable accessibilityLabel={kind.title} accessibilityRole="button" onPress={onPress}>
      <Glass level="inner" style={styles.kind}>
        <View style={[styles.kindTile, { backgroundColor: tone.soft }]}>
          <Icon color={tone.ink} name={iconOrFlag(kind.icon)} size={22} />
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
function StepHead({
  step,
  number,
  tone,
}: {
  step: TutorialStep;
  number: string | null;
  tone: TutorialCategoryTone;
}): ReactElement {
  return (
    <View style={styles.head}>
      {number === null ? null : (
        <RoundGlyph height={NUMBER} style={[styles.number, { backgroundColor: tone.ink }]} width={NUMBER}>
          {number}
        </RoundGlyph>
      )}
      <Text style={styles.title}>{step.title}</Text>
      {step.optional === true ? <Text style={styles.optional}>선택</Text> : null}
    </View>
  );
}

// What a step shows of its place, its facts and its buttons: those of the spot shown for a step with several.
function placeOfStep(
  guide: TutorialGuide,
  step: TutorialStep,
  spot: number,
): {
  name: string | null;
  sub: string | null;
  chips: TutorialStep['chips'];
  actions: readonly TutorialAction[];
} {
  const shown = step.spots?.[Math.max(0, Math.min(step.spots.length - 1, spot))];
  if (shown !== undefined) {
    const route: TutorialAction[] = shown.place === undefined ? [] : [{ kind: 'route', words: ROUTE_BUTTON }];
    return { name: shown.name, sub: shown.sub ?? null, chips: shown.chips, actions: route };
  }
  const named = step.name !== undefined && (guide.together !== true || step.showName === true);
  return {
    name: named ? (step.name ?? null) : null,
    sub: named ? (step.sub ?? null) : null,
    chips: step.chips,
    actions: step.actions ?? [],
  };
}

function StepBody(props: BubbleProps & { step: TutorialStep; index: number }): ReactElement {
  const { guide, position, tone, onSpot, onRoute, onAsk, step, index } = props;
  const { name, sub, chips, actions } = placeOfStep(guide, step, position.spot);
  // A place named as its step is named once, in the step's head (P06 ticket 91).
  const placeName = name === step.title ? null : name;
  return (
    <>
      <StepHead number={guide.together === true ? null : String(index + 1)} step={step} tone={tone} />
      {name === null ? null : (
        <View>
          {placeName === null ? null : <Text style={styles.place}>{placeName}</Text>}
          {sub === null ? null : <Text style={styles.sub}>{sub}</Text>}
        </View>
      )}
      {step.link === undefined ? null : <LinkButton url={step.link.url} words={step.link.words} />}
      {step.spots === undefined ? null : <Spots onPick={onSpot} shown={position.spot} spots={step.spots} tone={tone} />}
      {step.rows === undefined ? null : <Rows rows={step.rows} tone={tone} />}
      {chips === undefined || chips.length === 0 ? null : <Chips chips={chips} />}
      {actions.length === 0 && props.primary === undefined ? null : (
        <Actions actions={actions} onAsk={onAsk} onRoute={onRoute} primary={props.primary} tone={tone} />
      )}
    </>
  );
}

// What a quest's guide says in the frame's card (P06 ticket 94), which scrolls as the card does: the guide's or the
// step's paragraphs, then the kinds to choose from, or the step shown with its place, its link, its spots, its rows,
// its facts and its buttons.
export function GuideBody(props: BubbleProps): ReactElement | null {
  const { guide, position, tone, onKind } = props;
  const choosing = isChoosing(guide, position.kind);
  const shown = stepAt(guide, position);
  const about = shown?.step.about ?? guide.about;
  return (
    <View style={styles.content} testID="guide-body">
      {about === undefined || choosing ? null : <About paragraphs={about} />}
      {choosing
        ? (guide.kinds ?? []).map((kind) => (
            <KindOption
              key={kind.key}
              kind={kind}
              onPress={() => {
                onKind(kind.key);
              }}
              tone={tone}
            />
          ))
        : null}
      {!choosing && shown !== null ? <StepBody {...props} index={shown.index} step={shown.step} /> : null}
      {choosing && props.primary !== undefined ? (
        <Actions actions={[]} onAsk={props.onAsk} onRoute={props.onRoute} primary={props.primary} tone={tone} />
      ) : null}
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
  number: {
    overflow: 'hidden',
    borderRadius: radius.full,
    fontFamily: font.bold,
    fontSize: 14,
    color: color.onPrimary,
  },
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
  place: { fontFamily: font.bold, fontSize: 15, lineHeight: 22, color: color.ink },
  sub: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: color.inkMuted },
});
