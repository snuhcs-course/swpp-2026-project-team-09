/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-06  Opus 5.5   prompted by fyoon46
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-22  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-17  Opus 5.5   prompted by fyoon46
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-29  Opus 5.5   prompted by fyoon46
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import { type ReactElement, useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { now as clockNow } from '@/clock';
import { color, glassPanel, Icon, kindTone, radius, shadow, tutorialTone, useSlide, useToast } from '@/design-system';
import { inService, NOT_IN_SERVICE } from '@/features/shuttle/adapter';
import { useShuttleInService } from '@/features/shuttle/use-in-service';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { keepMapLayers, readMapLayers } from '@/storage/map-layers';
import { LayerToggle, type Toggle } from './layer-tiles';
import { LAYER_STACK, LAYERS_BUTTON } from './layout';
import { FollowsLowered } from './lowered-away';

// The layers of the map that are on. The phone keeps them for each User, so that they start as the User left them
// (P06 ticket 03), and they stay as they are while another tab is shown, since the main screen stays mounted.
export interface Layers {
  dining: boolean;
  shuttle: boolean;
  study: boolean;
}

export interface LayerStack {
  layers: Layers;
  open: boolean;
  toggleOpen: () => void;
  close: () => void;
  toggleDining: () => void;
  toggleShuttle: () => void;
  toggleStudy: () => void;
  // Turns the layer on, and leaves it on if it is: a map button of the chat.
  turnOn: (layer: keyof Layers) => void;
}

const ALL_OFF: Layers = { dining: false, shuttle: false, study: false };

function keep(layers: Layers): void {
  // A change the phone failed to keep lasts until the app closes.
  void keepMapLayers(layers).catch(() => null);
}

// The layers as the phone keeps them, and a change of one layer, which the phone keeps. They are off until what was
// kept is read, and nothing is kept before, so that the start's "off" never writes over it; a layer changed meanwhile
// keeps its change, and the others come as kept.
function useKeptLayers(): { layers: Layers; change: (layer: keyof Layers, on: (was: boolean) => boolean) => void } {
  const [layers, setLayers] = useState(ALL_OFF);
  // The layers as last set, for changes made one after another before a render.
  const latest = useRef(ALL_OFF);
  // The layers changed before the read ended, or null once it has.
  const changedEarly = useRef<Set<keyof Layers> | null>(new Set());
  const show = useCallback((next: Layers) => {
    latest.current = next;
    setLayers(next);
  }, []);
  useEffect(() => {
    let mounted = true;
    void readMapLayers().then((kept) => {
      const early = changedEarly.current;
      if (!mounted || early === null) {
        return;
      }
      changedEarly.current = null;
      const next = { ...kept };
      for (const layer of early) {
        next[layer] = latest.current[layer];
      }
      show(next);
      if (early.size > 0) {
        keep(next);
      }
    });
    return (): void => {
      mounted = false;
    };
  }, [show]);
  const change = useCallback(
    (layer: keyof Layers, on: (was: boolean) => boolean) => {
      const was = latest.current[layer];
      const now = on(was);
      if (now === was) {
        return;
      }
      const next = { ...latest.current, [layer]: now };
      show(next);
      if (changedEarly.current === null) {
        keep(next);
      } else {
        changedEarly.current.add(layer);
      }
    },
    [show],
  );
  return { layers, change };
}

type Change = (layer: keyof Layers, on: (was: boolean) => boolean) => void;

// A change the User makes by hand: turning the shuttle on outside its hours says that it is not running, once. The
// layer left on at the app's start, the hours ending, and a fetch that recovers say nothing: the tile reads 운행 종료.
function useShuttleByHand(change: Change): Change {
  const showToast = useToast();
  return useCallback(
    (layer, on) => {
      let turnedOn = false;
      change(layer, (was) => {
        const next = on(was);
        turnedOn = !was && next;
        return next;
      });
      if (layer === 'shuttle' && turnedOn && !inService(clockNow())) {
        showToast(NOT_IN_SERVICE);
      }
    },
    [change, showToast],
  );
}

// The stack's state. Android's back button closes the stack while the map is `inFront`, before a card under it.
export function useLayerStack(inFront: boolean): LayerStack {
  const [open, setOpen] = useState(false);
  const { layers, change } = useKeptLayers();
  const byHand = useShuttleByHand(change);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const turnOn = useCallback(
    (layer: keyof Layers) => {
      byHand(layer, () => true);
    },
    [byHand],
  );
  useBackToClose(open && inFront, close, { edge: false });
  return {
    layers,
    open,
    toggleOpen: () => {
      setOpen((now) => !now);
    },
    close,
    toggleDining: () => {
      change('dining', (on) => !on);
    },
    toggleShuttle: () => {
      byHand('shuttle', (on) => !on);
    },
    toggleStudy: () => {
      change('study', (on) => !on);
    },
    turnOn,
  };
}

// The 새내기 가이드's layer: on while its chip is, turned on and off as one switch with the chip's ✕ (P06 ticket 164).
export interface GuideSwitch {
  on: boolean;
  // A change on its way: the tile takes no second press.
  busy: boolean;
  onPress: () => void;
}

interface LayerControlsProps {
  stack: LayerStack;
  guide: GuideSwitch;
}

// The button, navy while the stack is open, with a dot in the colour of each layer that is on.
function LayersButton({
  open,
  on,
  onPress,
}: {
  open: boolean;
  on: readonly Toggle[];
  onPress: () => void;
}): ReactElement {
  return (
    <Pressable
      accessibilityLabel="편의기능 (식당 · 셔틀버스 · 공부공간 · 가이드)"
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      aria-expanded={open}
      onPress={onPress}
      style={[styles.button, open && styles.buttonOpen]}
    >
      <Icon color={open ? color.onPrimary : color.snuBlue} name="layers" size={22} />
      <View aria-hidden style={styles.dots}>
        {on.map(({ label, tint }) => (
          <View key={label} style={[styles.dot, { backgroundColor: tint }]} testID="layer-dot" />
        ))}
      </View>
    </Pressable>
  );
}

// The layers' toggles, from the bottom up, the 새내기 가이드's at the top. The shuttle's reads 운행 종료 while it is not
// in service.
function togglesOf(stack: LayerStack, guide: GuideSwitch, shuttleRuns: boolean): Toggle[] {
  return [
    { label: '식당', icon: 'meal', tint: kindTone.meal.ink, on: stack.layers.dining, onPress: stack.toggleDining },
    {
      label: '셔틀버스',
      icon: 'bus',
      tint: kindTone.shuttle.ink,
      on: stack.layers.shuttle,
      onPress: stack.toggleShuttle,
      notRunning: !shuttleRuns,
    },
    {
      label: '공부공간',
      icon: 'bookOpen',
      tint: kindTone.study.ink,
      on: stack.layers.study,
      onPress: stack.toggleStudy,
    },
    {
      label: '가이드',
      icon: 'compass',
      tint: tutorialTone.ink,
      on: guide.on,
      onPress: guide.onPress,
      busy: guide.busy,
    },
  ];
}

// The 편의기능 button and the stack of the `MainLayers` frame, which rises above it: the toggles from the bottom up,
// 식당, 셔틀버스, 공부공간 and 가이드, the 새내기 가이드's layer (P06 tickets 124 and 164). The menus open from a 식당 pin's 메뉴 보기. A transparent scrim over the map closes it.
export function LayerControls({ stack, guide }: LayerControlsProps): ReactElement {
  const { shown, progress } = useSlide(stack.open);
  const toggles = togglesOf(stack, guide, useShuttleInService());
  const rise = progress.interpolate({ inputRange: [0, 1], outputRange: [RISE, 0] });
  return (
    <>
      {stack.open ? (
        <Pressable
          accessibilityLabel="편의기능 레이어 닫기"
          accessibilityRole="button"
          onPress={stack.close}
          style={styles.scrim}
        />
      ) : null}
      <FollowsLowered testID="layers-follows">
        {shown ? (
          <Animated.View
            accessibilityLabel="편의기능 레이어"
            role="group"
            style={[styles.stack, { opacity: progress, transform: [{ translateY: rise }] }]}
          >
            {toggles.map((toggle) => (
              <LayerToggle key={toggle.label} {...toggle} />
            ))}
          </Animated.View>
        ) : null}
        <LayersButton on={toggles.filter(({ on }) => on)} onPress={stack.toggleOpen} open={stack.open} />
      </FollowsLowered>
    </>
  );
}

const RISE = 16;
const DOT = 5;

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill },
  stack: {
    ...glassPanel,
    position: 'absolute',
    right: LAYER_STACK.right,
    bottom: LAYER_STACK.bottom,
    flexDirection: 'column-reverse',
    gap: 6,
    padding: 6,
    borderRadius: 20,
  },
  button: {
    ...glassPanel,
    position: 'absolute',
    right: LAYERS_BUTTON.right,
    bottom: LAYERS_BUTTON.bottom,
    alignItems: 'center',
    justifyContent: 'center',
    width: LAYERS_BUTTON.size,
    height: LAYERS_BUTTON.size,
    borderRadius: radius.full,
  },
  // Open, the navy button: no panel line along its top.
  buttonOpen: { backgroundColor: color.snuBlue, boxShadow: shadow.float },
  dots: {
    position: 'absolute',
    right: 0,
    bottom: 6,
    left: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 3,
    pointerEvents: 'none',
  },
  dot: { width: DOT, height: DOT, borderRadius: radius.full, boxShadow: `0 0 0 1px ${color.surface}` },
});
