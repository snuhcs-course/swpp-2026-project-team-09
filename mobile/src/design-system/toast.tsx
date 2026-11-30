/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-22  Opus 5.5   prompted by TaeHyun79
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  createContext,
  type ReactElement,
  type ReactNode,
  use,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { Text } from './scaled-text';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { Icon, type IconName } from './icon';
import { seeThrough } from './see-through';
import { color, font, radius, space, text } from './tokens';
import { SLIDE_MS, useSlide } from './use-slide';

// Every notice stays 3 seconds, with an action or without one; its fade out ends at that time.
const SHOWN_MS = 3000;

// The fade in and the fade out are the panels' slide (`useSlide`). Where the phone asks for less motion the notice
// appears and goes at once.
const FADE_MS = SLIDE_MS;

const NOT_READY = '준비 중이에요';

// A word inside the line that acts, such as "보낸 신청 보기". Pressing it acts and hides the notice.
export interface ToastAction {
  label: string;
  onPress: () => void;
}

// What the words say: a result that went through, one that failed, or, left out, plain information with no icon.
export type NoticeIcon = 'success' | 'failure';

const ICON_OF: Record<NoticeIcon, IconName> = { success: 'check', failure: 'alert' };

export interface NoticeOptions {
  icon?: NoticeIcon;
  action?: ToastAction;
}

type ShowToast = (message: string, options?: NoticeOptions) => void;

interface Toast {
  message: string;
  icon?: NoticeIcon;
  action?: ToastAction;
}

interface Claim {
  height: number;
  side: number;
}

interface Toasts {
  show: ShowToast;
  // Says where the notice stands on a screen, `height` over the phone's own bar and `side` from each side, until the
  // call it gives is made. The notice stands where the latest claim that still holds says (`noticePlace`).
  claim: (height: number, side: number) => () => void;
}

const ToastContext = createContext<Toasts | null>(null);

// Where nothing is claimed: 24 over the phone's own bar, 16 from the sides.
const UNCLAIMED: Claim = { height: space[6], side: space[4] };

// What a notice stands on, from the screen's bottom: the phone's own bar, none without a provider of it, as in a test.
// While the phone's keyboard is up, the keyboard instead, and the notice is still clear of what was claimed.
function useToastFloor(): number {
  const inset = use(SafeAreaInsetsContext)?.bottom ?? 0;
  const keyboard = useKeyboardHeight(inset);
  return keyboard > 0 ? keyboard : inset;
}

// The app's one notice: a translucent line of its words, shown by `useToast` over everything it wraps, except an open
// Dialog. One at a time; a new one replaces the one before. It covers nothing: each screen claims its place.
export function ToastProvider({ children }: { children: ReactNode }): ReactElement {
  // A new object for every notice, so that the same words shown twice start the time again.
  const [toast, setToast] = useState<Toast | null>(null);
  const [claims, setClaims] = useState<readonly Claim[]>([]);
  const place = claims.at(-1) ?? UNCLAIMED;
  const floor = useToastFloor();
  const show = useCallback<ShowToast>((message, options = {}) => {
    setToast({ message, icon: options.icon, action: options.action });
    // iOS has no live regions: the words are announced by hand. Android reads the live region below.
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, []);
  const claim = useCallback((height: number, side: number) => {
    const mine = { height, side };
    setClaims((now) => [...now, mine]);
    return (): void => {
      setClaims((now) => now.filter((other) => other !== mine));
    };
  }, []);
  const toasts = useMemo(() => ({ show, claim }), [show, claim]);
  // A notice shown at the very moment this one ends stays.
  const done = useCallback((): void => {
    setToast((now) => (now === toast ? null : now));
  }, [toast]);
  return (
    <ToastContext value={toasts}>
      {children}
      {toast === null ? null : (
        <ToastShown bottom={floor + place.height} onDone={done} side={place.side} toast={toast} />
      )}
    </ToastContext>
  );
}

// One notice from its fade in to the end of its fade out, `SHOWN_MS` in all.
function ToastShown({
  toast,
  bottom,
  side,
  onDone,
}: {
  toast: Toast;
  bottom: number;
  side: number;
  onDone: () => void;
}): ReactElement {
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [shownAt, setShownAt] = useState(toast);
  if (shownAt !== toast) {
    setShownAt(toast);
    setLeaving(false);
  }
  const { progress } = useSlide(entered && !leaving);
  useEffect(() => {
    setEntered(true);
  }, []);
  useEffect(() => {
    const fading = setTimeout(() => {
      setLeaving(true);
    }, SHOWN_MS - FADE_MS);
    const done = setTimeout(onDone, SHOWN_MS);
    return (): void => {
      clearTimeout(fading);
      clearTimeout(done);
    };
  }, [toast, onDone]);
  return (
    <Animated.View style={[styles.layer, { bottom, left: side, right: side, opacity: progress }]} testID="toast-layer">
      <NoticeLine
        action={toast.action === undefined ? undefined : { ...toast.action, onDone }}
        icon={toast.icon}
        live
        onPress={onDone}
        testID="toast-line"
        words={toast.message}
      />
    </Animated.View>
  );
}

// The notice's line, also the one the hints over the map and the cards are drawn with: ink at 62%, white words, fully
// rounded, as wide as its words in the middle of where it stands, two lines at most, or `lines`. `style` places it.
// Pressed, it is not one element for a screen reader: its words' live region and its action's button stay reachable.
export function NoticeLine({
  words,
  icon,
  action,
  onPress,
  live = false,
  lines = 2,
  style,
  testID,
}: {
  words: string;
  icon?: NoticeIcon;
  action?: ToastAction & { onDone: () => void };
  onPress?: () => void;
  live?: boolean;
  lines?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}): ReactElement {
  const said = (
    <View
      accessibilityLiveRegion={live ? 'polite' : undefined}
      accessibilityRole={live ? 'alert' : undefined}
      accessible={live}
      style={styles.said}
    >
      {icon === undefined ? null : (
        <Icon color={color.surface} name={ICON_OF[icon]} size={ICON} testID={`toast-icon-${ICON_OF[icon]}`} />
      )}
      <Text numberOfLines={lines} style={styles.words}>
        {words}
      </Text>
    </View>
  );
  const inside = (
    <>
      {said}
      {action === undefined ? null : <ActionWord action={action} />}
    </>
  );
  return onPress === undefined ? (
    <View style={[styles.line, styles.still, style]} testID={testID}>
      {inside}
    </View>
  ) : (
    <Pressable accessible={false} onPress={onPress} style={[styles.line, style]} testID={testID}>
      {inside}
    </Pressable>
  );
}

function ActionWord({ action }: { action: ToastAction & { onDone: () => void } }): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={space[3]}
      onPress={() => {
        action.onPress();
        action.onDone();
      }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text style={styles.action}>{action.label}</Text>
    </Pressable>
  );
}

// Gives the call that shows a notice.
function useToasts(): Toasts {
  const toasts = use(ToastContext);
  if (toasts === null) {
    throw new Error('A toast must be used inside a ToastProvider');
  }
  return toasts;
}

export function useToast(): ShowToast {
  return useToasts().show;
}

// For a screen with something fixed to its bottom: while the screen is shown and `active`, a notice stands `height`
// over the phone's own bar and `side` from each side, as `noticePlace` gives them. A screen that stays mounted behind
// another, such as a tab, passes whether it is the one in front. A screen without it calls nothing, and a notice
// stands just above the phone's own bar.
export function useToastAbove(height: number, active = true, side: number = space[4]): void {
  const { claim } = useToasts();
  useEffect(() => (active ? claim(height, side) : undefined), [height, side, active, claim]);
}

// Gives the call for a control whose feature belongs to another task: it says that the feature is not ready.
export function useNotReadyToast(): () => void {
  const show = useToast();
  return useCallback(() => {
    show(NOT_READY);
  }, [show]);
}

const ICON = 18;
const GAP = space[2];

const styles = StyleSheet.create({
  // Its distance from the bottom and the sides is set where it is drawn; the line stands in the middle of that.
  layer: { position: 'absolute', alignItems: 'center', pointerEvents: 'box-none' },
  line: {
    alignSelf: 'center',
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
    paddingVertical: space[2],
    paddingHorizontal: space[4],
    borderRadius: radius.full,
    backgroundColor: seeThrough(color.ink, 0.62),
  },
  // A hint takes no touch: what is under it is pressed through it.
  still: { pointerEvents: 'none' },
  said: { flexDirection: 'row', alignItems: 'center', flexShrink: 1, gap: GAP },
  words: { ...text.label, flexShrink: 1, fontFamily: font.semiBold, color: color.surface, textAlign: 'center' },
  action: { ...text.label, fontFamily: font.semiBold, color: color.surface, textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});
