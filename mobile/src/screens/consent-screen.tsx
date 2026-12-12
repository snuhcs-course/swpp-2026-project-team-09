/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-24  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-26  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-27  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-12-06  Fable 5.2  prompted by fyoon46
 ******************************************************************************/

import { router } from 'expo-router';
import { type ReactElement, useState } from 'react';
import { Pressable, ScrollView, type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';
import { Text } from '@/design-system/scaled-text';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { signOut } from '@/auth/sign-in';
import { agreeToDocuments } from '@/consent/choices';
import { Button, color, font, Icon, radius, size, space, text, useToast, useToastAbove } from '@/design-system';
import { useSession } from '@/session/session';
import { CheckBox } from './check-box';
import { USAGE_RECEIVER, UsageAsk, useUsageAsk } from './consent-usage-ask';
import {
  ERROR_REPORTS_HEADING,
  LEGAL_DOCUMENTS,
  type LegalDocument,
  USAGE_HEADING,
  USAGE_PART,
} from './legal-documents';
import { noticePlace } from './notice-place';

// Names the privacy policy's part on error reports, which are sent from the start unless the User turns them off.
export const CONSENT_ERROR_REPORTS = `개인정보 처리방침의 '${ERROR_REPORTS_HEADING}'에 앱에 오류가 나면 무엇을 누구에게 보내는지 적혀 있어요. 내 정보 › 오류 보고 보내기에서 언제든 끌 수 있어요.`;

// The rows of the consent (P08 ticket 20), in the order shown: the three legal documents, each required (필수), and the
// item on usage data, optional (선택).
const REQUIRED: readonly LegalDocument[] = ['terms', 'privacy', 'location'];
export type ConsentItem = LegalDocument | 'usage';
const ITEMS: readonly ConsentItem[] = [...REQUIRED, 'usage'];

// The item on usage data: its title, the sentence under it, and its link's name. Not ticked means no; "전체 동의" ticks
// it with the others.
export const USAGE_ITEM = {
  title: '사용 기록을 앱 개선에 이용',
  sentence: `연 화면과 쓴 기능의 기록만 ${USAGE_RECEIVER}에 보내요. 이름이나 글 내용은 보내지 않아요. 내 정보에서 언제든 바꿀 수 있어요.`,
  link: `개인정보 처리방침의 '${USAGE_HEADING}' 보기`,
} as const;

// A row's checkbox is named by its tag and its title: "[필수] 이용약관".
export function consentItemLabel(item: ConsentItem): string {
  return item === 'usage' ? `[선택] ${USAGE_ITEM.title}` : `[필수] ${LEGAL_DOCUMENTS[item]}`;
}

// The name of the link beside a row, which opens its document: "이용약관 보기".
export function consentItemLink(item: ConsentItem): string {
  return item === 'usage' ? USAGE_ITEM.link : `${LEGAL_DOCUMENTS[item]} 보기`;
}

export const CONSENT_ALL = { title: '전체 동의', sentence: '선택 항목도 함께 동의해요.' } as const;
// The words under "동의하고 시작" while a required row is not ticked.
export const CONSENT_HINT = '필수 항목에 모두 동의하면 시작할 수 있어요';
export const CONSENT_NOT_SAVED = '동의를 저장하지 못했어요';

type Ticks = Record<ConsentItem, boolean>;
const NONE: Ticks = { terms: false, privacy: false, location: false, usage: false };
const WIDEST = 390;

function open(item: ConsentItem): void {
  // The same document asked for twice is opened once.
  router.navigate(
    item === 'usage'
      ? { pathname: '/legal/[document]', params: { document: 'privacy', part: USAGE_PART } }
      : { pathname: '/legal/[document]', params: { document: item } },
  );
}

interface TickProps {
  checked: boolean;
  disabled: boolean;
  onPress: () => void;
}

// "전체 동의": ticks every row, the optional one included, or, with every row ticked, clears them all.
function AllRow({ checked, disabled, onPress }: TickProps): ReactElement {
  return (
    <Pressable
      accessibilityHint={CONSENT_ALL.sentence}
      accessibilityLabel={CONSENT_ALL.title}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }): StyleProp<ViewStyle> => [styles.all, pressed && styles.pressed]}
    >
      <CheckBox checked={checked} />
      <View style={styles.words}>
        <Text style={styles.allTitle}>{CONSENT_ALL.title}</Text>
        <Text style={styles.allSentence}>{CONSENT_ALL.sentence}</Text>
      </View>
    </Pressable>
  );
}

// One row: a checkbox with the row's tag and title, and beside it "보기", which opens the row's document. The item on
// usage data has its sentence under the title. A checkbox's label stands in for its words to a screen reader, so the
// sentence under a title is its hint, read after the label ("전체 동의" has one too).
function ItemRow({ item, checked, disabled, onPress }: TickProps & { item: ConsentItem }): ReactElement {
  const optional = item === 'usage';
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityHint={optional ? USAGE_ITEM.sentence : undefined}
        accessibilityLabel={consentItemLabel(item)}
        accessibilityRole="checkbox"
        accessibilityState={{ checked, disabled }}
        disabled={disabled}
        onPress={onPress}
        style={({ pressed }): StyleProp<ViewStyle> => [styles.tick, pressed && styles.pressed]}
      >
        <CheckBox checked={checked} />
        <View style={styles.words}>
          <Text style={styles.rowTitle}>
            <Text style={optional ? styles.tagOptional : styles.tagRequired}>{optional ? '[선택] ' : '[필수] '}</Text>
            {optional ? USAGE_ITEM.title : LEGAL_DOCUMENTS[item]}
          </Text>
          {optional ? <Text style={styles.rowSentence}>{USAGE_ITEM.sentence}</Text> : null}
        </View>
      </Pressable>
      <Pressable
        accessibilityLabel={consentItemLink(item)}
        accessibilityRole="link"
        onPress={() => {
          open(item);
        }}
        style={({ pressed }): StyleProp<ViewStyle> => [styles.view, pressed && styles.pressed]}
      >
        <Text style={styles.viewWords}>보기</Text>
        <Icon color={color.inkSubtle} name="chevronRight" size={16} />
      </Pressable>
    </View>
  );
}

// "전체 동의", the divider and the four rows. No press is taken while `disabled`. `onAll` is told of a press of
// "전체 동의" that ticks the rows.
function ConsentRows({
  ticks,
  disabled,
  onChange,
  onAll,
}: {
  ticks: Ticks;
  disabled: boolean;
  onChange: (ticks: Ticks) => void;
  onAll: () => void;
}): ReactElement {
  const all = ITEMS.every((item) => ticks[item]);
  return (
    <>
      <AllRow
        checked={all}
        disabled={disabled}
        onPress={() => {
          onChange({ terms: !all, privacy: !all, location: !all, usage: !all });
          if (!all) {
            onAll();
          }
        }}
      />
      <View style={styles.list}>
        {ITEMS.map((item) => (
          <ItemRow
            checked={ticks[item]}
            disabled={disabled}
            item={item}
            key={item}
            onPress={() => {
              onChange({ ...ticks, [item]: !ticks[item] });
            }}
          />
        ))}
      </View>
    </>
  );
}

// What the buttons do. One at a time: while one is at work, neither takes a press. "동의하고 시작" goes on only once the
// account took the consent; a failed send says so, and the button tries again.
function useConsent(): { working: boolean; agreed: (usage: boolean) => void; out: () => void } {
  const { agree, leave } = useSession();
  const showToast = useToast();
  const [working, setWorking] = useState(false);
  const agreed = (usage: boolean): void => {
    setWorking(true);
    agreeToDocuments(usage).then(agree, () => {
      setWorking(false);
      showToast(CONSENT_NOT_SAVED, { icon: 'failure' });
    });
  };
  const out = (): void => {
    setWorking(true);
    void signOut()
      .catch(() => null)
      .then(leave);
  };
  return { working, agreed, out };
}

// Asks the User to agree to the three legal documents, after a sign-in and before Onboarding, whenever the account
// holds no consent to the current version (`consentAsked`), in the way sign-ups usually ask: "전체 동의" over a row for
// each document and one for usage data, each with a checkbox and a link to its text (P08 ticket 20). No row is ticked
// at first. "동의하고 시작" takes a press once the three required rows are ticked, and sends the usage row as it
// stands: not ticked is the answer no, stored as a choice made. The rows take no press while the button is at work, so
// that what is sent is what they show. A User who does not agree signs out. No wireframe draws this screen; its look is
// the design system's.
// With the usage row not ticked, "동의하고 시작" first asks once whether to send usage data (`useUsageAsk`).
export function ConsentScreen(): ReactElement {
  const insets = useSafeAreaInsets();
  const [ticks, setTicks] = useState<Ticks>(NONE);
  const { working, agreed, out } = useConsent();
  const required = REQUIRED.every((item) => ticks[item]);
  const ask = useUsageAsk(ticks.usage, required, (usage) => {
    setTicks({ ...ticks, usage });
    agreed(usage);
  });
  const asking = ask.sheet.open;
  const [foot, setFoot] = useState(0);
  useToastAbove(noticePlace({ kind: 'footer', height: Math.max(0, foot - insets.bottom) }, insets.bottom).bottom);
  return (
    <View style={styles.screen}>
      {/* Under the ask the screen is not read out, and its rows take no press. */}
      <View
        accessibilityElementsHidden={asking}
        importantForAccessibility={asking ? 'no-hide-descendants' : 'auto'}
        style={styles.column}
      >
        <ScrollView bounces={false} contentContainerStyle={[styles.upper, { paddingTop: insets.top + space[10] }]}>
          <Text accessibilityRole="header" style={styles.title}>
            약관에 동의해 주세요
          </Text>
          <Text style={styles.sentence}>SNU Now를 쓰려면 아래 약관에 동의해야 해요.</Text>
          <ConsentRows disabled={working || asking} onAll={ask.settle} onChange={setTicks} ticks={ticks} />
          <Text style={styles.note}>{CONSENT_ERROR_REPORTS}</Text>
        </ScrollView>
        <View
          onLayout={(event) => {
            setFoot(event.nativeEvent.layout.height);
          }}
          style={[styles.foot, { paddingBottom: insets.bottom + space[4] }]}
        >
          <Button disabled={working || !required} full onPress={ask.start} size="lg">
            동의하고 시작
          </Button>
          {required ? null : <Text style={styles.hint}>{CONSENT_HINT}</Text>}
          <Button centred disabled={working} onPress={out} variant="ghost">
            로그아웃
          </Button>
        </View>
      </View>
      <UsageAsk {...ask.sheet} />
    </View>
  );
}

const ROW_LINE = 20;

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  // A phone's width, in the middle of a wider screen.
  column: { flex: 1, alignSelf: 'center', width: '100%', maxWidth: WIDEST },
  upper: { paddingHorizontal: space[6], paddingBottom: space[6] },
  title: { ...text.titleLg, color: color.ink },
  sentence: { ...text.body, marginTop: space[2], color: color.inkMuted },
  // "전체 동의", on a soft ground, over the divider.
  all: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: size.appBar,
    marginTop: space[6],
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: color.surfaceSubtle,
  },
  allTitle: { ...text.bodyLg, fontFamily: font.bold, color: color.ink },
  allSentence: { ...text.caption, fontFamily: font.regular, color: color.inkMuted },
  list: { marginTop: space[4], paddingTop: space[2], borderTopWidth: 1, borderTopColor: color.border },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  // The checkbox and its words, as wide as the row leaves beside "보기" and at least a touch target high. The box is as
  // high as the title's first line, so the two stand level when the title wraps.
  tick: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space[3],
    minHeight: size.touchMin,
    paddingVertical: (size.touchMin - ROW_LINE) / 2,
    paddingLeft: space[4],
    paddingRight: space[2],
    borderRadius: radius.md,
  },
  words: { flex: 1, gap: space[1] },
  rowTitle: { ...text.body, lineHeight: ROW_LINE, color: color.ink },
  tagRequired: { fontFamily: font.semiBold, color: color.snuBlue },
  tagOptional: { fontFamily: font.semiBold, color: color.inkMuted },
  rowSentence: { ...text.caption, fontFamily: font.regular, color: color.inkMuted },
  view: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 2,
    minWidth: size.touchMin,
    minHeight: size.touchMin,
    paddingHorizontal: space[2],
    borderRadius: radius.md,
  },
  viewWords: { ...text.label, fontFamily: font.medium, color: color.inkMuted },
  pressed: { backgroundColor: color.blue50 },
  note: { ...text.caption, fontFamily: font.regular, marginTop: space[4], color: color.inkMuted },
  hint: { ...text.caption, fontFamily: font.regular, textAlign: 'center', color: color.inkMuted },
  foot: { gap: space[3], paddingTop: space[3], paddingHorizontal: space[6] },
});
