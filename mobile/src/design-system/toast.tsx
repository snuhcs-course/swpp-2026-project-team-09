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
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View } from 'react-native';
import { Text } from './scaled-text';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { useKeyboardHeight } from '@/hooks/use-keyboard-height';
import { Icon, type IconName } from './icon';
import { color, font, radius, space, text } from './tokens';

// Long enough to read one short sentence: the time the `Main` frame gives its toasts.
const SHOWN_MS = 2400;

// A toast with an action stays longer, for the User to read the words and then reach the action.
const SHOWN_WITH_ACTION_MS = 4000;

const NOT_READY = '준비 중이에요';

// A word at the toast's end that acts, such as 되돌리기. Pressing it acts and hides the toast.
export interface ToastAction {
  label: string;
  onPress: () => void;
}

// `shownMs` is how long the words stay. Left out, 2400 ms, or 4000 ms with an action. `icon` is the check mark unless given, such as `alert`.
type ShowToast = (message: string, shownMs?: number, icon?: IconName, action?: ToastAction) => void;

interface Toast {
  message: string;
  shownMs: number;
  icon: IconName;
  action?: ToastAction;
}

interface Toasts {
  show: ShowToast;
  // Says how much of the screen's bottom is taken, by a bottom navigation for example, until the call it gives is
  // made. The toast sits above the latest claim that still holds.
  claim: (height: number) => () => void;
}

const ToastContext = createContext<Toasts | null>(null);

// What a toast stands on, from the screen's bottom: the phone's own bar, none without a provider of it, as in a test.
// While the phone's keyboard is up, the keyboard instead, and the toast is still clear of what was claimed: a form's
// footer rises above the keyboard, and a navigation the keyboard covers only puts the toast that much higher.
function useToastFloor(): number {
  const inset = use(SafeAreaInsetsContext)?.bottom ?? 0;
  const keyboard = useKeyboardHeight(inset);
  return keyboard > 0 ? keyboard : inset;
}

// Shows one toast at a time over everything it wraps, except an open Dialog, which the phone draws above the app. A
// new toast replaces the one before it. The design system has no toast; the `Main` frame draws one, a dark bar from
// side to side with a check mark before its words and no shadow, and the app adds it in the design system's terms.
export function ToastProvider({ children }: { children: ReactNode }): ReactElement {
  // A new object for every toast, so that the same words shown twice start the time again.
  const [toast, setToast] = useState<Toast | null>(null);
  const [claims, setClaims] = useState<readonly { height: number }[]>([]);
  const taken = claims.at(-1)?.height ?? 0;
  const floor = useToastFloor();
  const show = useCallback<ShowToast>((message, shownMs, icon = 'check', action) => {
    setToast({ message, shownMs: shownMs ?? (action === undefined ? SHOWN_MS : SHOWN_WITH_ACTION_MS), icon, action });
    // iOS has no live regions: the words are announced by hand. Android reads the live region below.
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, []);
  useEffect(() => {
    const timer =
      toast === null
        ? null
        : setTimeout(() => {
            // A toast shown at the very moment this one ends stays.
            setToast((now) => (now === toast ? null : now));
          }, toast.shownMs);
    return (): void => {
      if (timer !== null) {
        clearTimeout(timer);
      }
    };
  }, [toast]);
  const claim = useCallback((height: number) => {
    const mine = { height };
    setClaims((now) => [...now, mine]);
    return (): void => {
      setClaims((now) => now.filter((other) => other !== mine));
    };
  }, []);
  const toasts = useMemo(() => ({ show, claim }), [show, claim]);
  return (
    <ToastContext value={toasts}>
      {children}
      {toast === null ? null : (
        <ToastBar
          bottom={floor + taken + space[6]}
          onDone={() => {
            setToast(null);
          }}
          toast={toast}
        />
      )}
    </ToastContext>
  );
}

function ToastBar({ toast, bottom, onDone }: { toast: Toast; bottom: number; onDone: () => void }): ReactElement {
  return (
    <View style={[styles.layer, toast.action !== undefined && styles.acting, { bottom }]} testID="toast-layer">
      <View style={styles.toast}>
        <View accessibilityLiveRegion="polite" accessibilityRole="alert" accessible style={styles.said}>
          <Icon color={color.onPrimary} name={toast.icon} size={ICON} testID={`toast-icon-${toast.icon}`} />
          <Text style={styles.words}>{toast.message}</Text>
        </View>
        {toast.action === undefined ? null : <ActionWord action={toast.action} onDone={onDone} />}
      </View>
    </View>
  );
}

function ActionWord({ action, onDone }: { action: ToastAction; onDone: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={space[3]}
      onPress={() => {
        action.onPress();
        onDone();
      }}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <Text style={styles.action}>{action.label}</Text>
    </Pressable>
  );
}

// Gives the call that shows a toast.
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

// For a screen with something fixed to its bottom, such as the bottom navigation: while the screen is shown and
// `active`, a toast sits above that height. A screen that stays mounted behind another, such as a tab, passes whether
// it is the one in front. A screen without it calls nothing, and a toast sits just above the phone's own bar.
export function useToastAbove(height: number, active = true): void {
  const { claim } = useToasts();
  useEffect(() => (active ? claim(height) : undefined), [height, active, claim]);
}

// Gives the call for a control whose feature belongs to another task: it says that the feature is not ready.
export function useNotReadyToast(): () => void {
  const show = useToast();
  return useCallback(() => {
    show(NOT_READY);
  }, [show]);
}

const ICON = 18;
const GAP = 10;

const styles = StyleSheet.create({
  // Its distance from the bottom is set where it is drawn. The bar runs from side to side.
  layer: {
    position: 'absolute',
    right: space[4],
    left: space[4],
    pointerEvents: 'none',
  },
  // A toast with an action takes presses on itself alone.
  acting: { pointerEvents: 'box-none' },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
    paddingVertical: space[3],
    paddingHorizontal: space[4],
    borderRadius: radius.md,
    backgroundColor: color.ink,
  },
  said: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: GAP },
  // The frame's words are the label's size in the medium weight.
  words: { ...text.label, flexShrink: 1, fontFamily: font.medium, color: color.onPrimary },
  action: { ...text.label, fontFamily: font.semiBold, color: color.onPrimary, textDecorationLine: 'underline' },
  pressed: { opacity: 0.6 },
});
