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
import { StyleSheet, View, type ViewStyle } from 'react-native';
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

interface Anchor {
  ref: RefObject<View | null>;
  press: RefObject<AnchorPress | undefined>;
}

export interface Anchors {
  // The anchors on screen now, by name, which change as screens register and leave.
  names: ReadonlySet<AnchorName>;
  // The anchor's place in the window, or null when it is not on screen.
  measure: (name: AnchorName) => Promise<Rect | null>;
  press: (name: AnchorName, words?: string) => void;
  // Each move of an anchor's layout, to measure it again.
  moved: number;
}

interface Registry {
  register: (name: AnchorName, anchor: Anchor) => () => void;
  moved: () => void;
}

const RegistryContext = createContext<Registry | null>(null);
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

// Where the screens register their anchors and the Tour finds them.
export function TourAnchorsProvider({ children }: { children: ReactNode }): ReactElement {
  const anchors = useRef(new Map<AnchorName, Anchor>());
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
    }),
    [],
  );
  const found = useMemo<Anchors>(
    () => ({
      names,
      moved,
      measure: (name): Promise<Rect | null> => measureOf(anchors.current.get(name)?.ref.current ?? null),
      press: (name, words): void => {
        anchors.current.get(name)?.press.current?.(words);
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
): { ref: RefObject<View | null>; onLayout: () => void } {
  const registry = use(RegistryContext);
  const ref = useRef<View | null>(null);
  const pressRef = useRef<AnchorPress | undefined>(press);
  useLayoutEffect(() => {
    pressRef.current = press;
  });
  useEffect((): (() => void) | void => {
    if (registry === null || !shown) {
      return;
    }
    return registry.register(name, { ref, press: pressRef });
  }, [registry, name, shown]);
  return { ref, onLayout: registry?.moved ?? noop };
}

function noop(): void {
  // Nothing to tell outside the Tour.
}

interface TourAnchorProps {
  name: AnchorName;
  press?: AnchorPress;
  shown?: boolean;
  style?: ViewStyle;
  children?: ReactNode;
}

// A view registered as the anchor `name`, around what it points at or standing alone for a part of the screen.
export function TourAnchor({ name, press, shown = true, style, children }: TourAnchorProps): ReactElement {
  const { ref, onLayout } = useTourAnchor(name, press, shown);
  return (
    <View collapsable={false} onLayout={onLayout} pointerEvents="box-none" ref={ref} style={style}>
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
