/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import {
  createContext,
  type ReactElement,
  type ReactNode,
  type RefObject,
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import type { AnchorName } from './script';

// Tour anchors (P09): the stable names of what the Tour points at, each registered by the screen that draws it. The
// Tour finds the anchor's place on screen and lights it, and a step that waits for a press of it runs what the anchor
// gives, as the real press does.

// What a press of the lit thing does, with the words a step types into it, such as "배고파" into the AI input.
export type AnchorPress = (words?: string) => void;

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Scrolls the screen an anchor is on by `dy`, so that a thing below or above what shows comes into view.
export type AnchorScroll = (dy: number) => void;

interface Anchor {
  ref: RefObject<View | null>;
  press: RefObject<AnchorPress | undefined>;
  scroll: RefObject<AnchorScroll | undefined>;
}

// Told of each touch that starts inside an anchor, by its name.
type TouchListener = (name: AnchorName) => void;

export interface Anchors {
  // The anchors on screen now, by name, which change as screens register and leave.
  names: ReadonlySet<AnchorName>;
  // The anchor's place in the window, or null when it is not on screen.
  measure: (name: AnchorName) => Promise<Rect | null>;
  press: (name: AnchorName, words?: string) => void;
  // Each move of an anchor's layout, to measure it again.
  moved: number;
  // Scrolls the anchor's screen by `dy`, where its screen scrolls.
  scrollBy: (name: AnchorName, dy: number) => void;
  // A listener told of each touch inside an anchor, until the returned function is called.
  listen: (listener: TouchListener) => () => void;
}

interface Registry {
  register: (name: AnchorName, anchor: Anchor) => () => void;
  moved: () => void;
  touched: (name: AnchorName) => void;
}

const RegistryContext = createContext<Registry | null>(null);
const ScrollContext = createContext<AnchorScroll | undefined>(undefined);

// A ScrollView's way to bring a thing into view: its ref and scroll handler to give it, and the scroll by `dy` for
// `TourScroll`. `onScroll` is the screen's own handler, still called.
export function useTourScroll(
  ref: RefObject<ScrollView | null>,
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void,
): { onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void; by: AnchorScroll } {
  const scrolled = useRef(0);
  return {
    onScroll: (event) => {
      scrolled.current = event.nativeEvent.contentOffset.y;
      onScroll?.(event);
    },
    by: (dy) => {
      ref.current?.scrollTo({ y: Math.max(0, scrolled.current + dy) });
    },
  };
}

// A screen that scrolls, such as 내 정보, gives the anchors inside it the way to bring them into view.
export function TourScroll({ by, children }: { by: AnchorScroll; children: ReactNode }): ReactElement {
  return <ScrollContext value={by}>{children}</ScrollContext>;
}
const AnchorsContext = createContext<Anchors | null>(null);

function measureOf(view: View | null): Promise<Rect | null> {
  if (view === null) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    view.measureInWindow((x, y, width, height) => {
      resolve({ x, y, width, height });
    });
  });
}

// The registry the screens register with, over the anchors it keeps, and the names and moves it gives the Tour.
function useRegistry(
  anchors: RefObject<Map<AnchorName, Anchor>>,
  listeners: RefObject<Set<TouchListener>>,
): { registry: Registry; names: ReadonlySet<AnchorName>; moved: number } {
  const [names, setNames] = useState<ReadonlySet<AnchorName>>(new Set());
  const [moved, setMoved] = useState(0);
  const registry = useMemo<Registry>(
    () => ({
      register: (name, anchor) => {
        anchors.current.set(name, anchor);
        setNames(new Set(anchors.current.keys()));
        return (): void => {
          if (anchors.current.get(name) === anchor) {
            anchors.current.delete(name);
            setNames(new Set(anchors.current.keys()));
          }
        };
      },
      moved: (): void => {
        setMoved((count) => count + 1);
      },
      touched: (name): void => {
        for (const listener of listeners.current) {
          listener(name);
        }
      },
    }),
    [anchors, listeners],
  );
  return { registry, names, moved };
}

// Where the screens register their anchors and the Tour finds them.
export function TourAnchorsProvider({ children }: { children: ReactNode }): ReactElement {
  const anchors = useRef(new Map<AnchorName, Anchor>());
  const listeners = useRef(new Set<TouchListener>());
  const { registry, names, moved } = useRegistry(anchors, listeners);
  const found = useMemo<Anchors>(
    () => ({
      names,
      moved,
      measure: (name): Promise<Rect | null> => measureOf(anchors.current.get(name)?.ref.current ?? null),
      press: (name, words): void => {
        anchors.current.get(name)?.press.current?.(words);
      },
      scrollBy: (name, dy): void => {
        anchors.current.get(name)?.scroll.current?.(dy);
      },
      listen: (listener): (() => void) => {
        listeners.current.add(listener);
        return (): void => {
          listeners.current.delete(listener);
        };
      },
    }),
    [names, moved],
  );
  return (
    <RegistryContext value={registry}>
      <AnchorsContext value={found}>{children}</AnchorsContext>
    </RegistryContext>
  );
}

export function useAnchors(): Anchors | null {
  return use(AnchorsContext);
}

// Registers the view the returned ref is put on as the anchor `name`, while `shown`. Its `onLayout` tells the Tour to
// measure again. Outside the Tour's provider, as in the catalogue, it does nothing.
export function useTourAnchor(
  name: AnchorName,
  press?: AnchorPress,
  shown = true,
  scroll?: AnchorScroll,
): { ref: RefObject<View | null>; onLayout: () => void; onTouchStart: () => void } {
  const registry = use(RegistryContext);
  const around = use(ScrollContext);
  const scrollBy = scroll ?? around;
  const ref = useRef<View | null>(null);
  const pressRef = useRef<AnchorPress | undefined>(press);
  const scrollRef = useRef<AnchorScroll | undefined>(scrollBy);
  useLayoutEffect(() => {
    pressRef.current = press;
    scrollRef.current = scrollBy;
  });
  useEffect((): (() => void) | void => {
    if (registry === null || !shown) {
      return;
    }
    return registry.register(name, { ref, press: pressRef, scroll: scrollRef });
  }, [registry, name, shown]);
  return {
    ref,
    onLayout: registry?.moved ?? noop,
    onTouchStart: (): void => {
      registry?.touched(name);
    },
  };
}

function noop(): void {
  // Nothing to tell outside the Tour.
}

interface TourAnchorProps {
  name: AnchorName;
  press?: AnchorPress;
  shown?: boolean;
  // Where the anchor's screen scrolls, as 내 정보's: how to bring it into view.
  scroll?: AnchorScroll;
  style?: ViewStyle;
  children?: ReactNode;
}

// A view registered as the anchor `name`, around what it points at or standing alone for a part of the screen.
// A touch that starts inside it is told to the Tour, which ends a tab's tour on a press of its lit thing.
export function TourAnchor({ name, press, shown = true, scroll, style, children }: TourAnchorProps): ReactElement {
  const { ref, onLayout, onTouchStart } = useTourAnchor(name, press, shown, scroll);
  return (
    <View
      collapsable={false}
      onLayout={onLayout}
      onTouchStart={onTouchStart}
      pointerEvents="box-none"
      ref={ref}
      style={style}
    >
      {children}
    </View>
  );
}

// A part of the screen with nothing of its own to wrap, such as the map between its lists and its input.
export function TourRegion({
  name,
  shown,
  style,
}: {
  name: AnchorName;
  shown?: boolean;
  style: ViewStyle;
}): ReactElement {
  return <TourAnchor name={name} shown={shown} style={StyleSheet.flatten([styles.region, style])} />;
}

const styles = StyleSheet.create({
  region: { position: 'absolute', pointerEvents: 'none' },
});
