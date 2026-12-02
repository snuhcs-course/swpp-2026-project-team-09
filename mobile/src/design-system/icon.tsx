/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-16  Opus 5.5   prompted by fyoon46
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-18  Fable 5.2  prompted by AhnJinYoung
 * 2026-11-25  Opus 5.5   prompted by TaeHyun79
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-03  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { ReactElement } from 'react';
import { Platform } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { color } from './tokens';

// One stroke of an icon on the 24-point grid: a path, a circle (centre and radius) or a rounded rectangle.
type Stroke =
  | { path: string }
  | { circle: readonly [x: number, y: number, r: number] }
  | { rect: readonly [x: number, y: number, width: number, height: number, corner: number] };

// The design system's line icons: a 24-point grid, a 2-point round stroke, filled only where `Icon` is asked to.
const ICONS = {
  map: [{ path: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z' }, { path: 'M9 4v14' }, { path: 'M15 6v14' }],
  // Not the design system's: the bottom bar's middle, the map and the AI (A04 ticket 09), a folded map whose top
  // right corner is a sparkle, as the proposal's 권장 boards draw it.
  mapSpark: [
    { path: 'M3 7.5l5-1.8 6 1.8 4-1.5v7M21 16.5v1.5l-6 2-6-2-6 2V7.5' },
    { path: 'M8 5.7v12.3M14 7.5v6' },
    { path: 'M18.5 9.5l.9 2.2 2.2.9-2.2.9-.9 2.2-.9-2.2-2.2-.9 2.2-.9z' },
  ],
  // Not the design system's: the bottom bar's 오늘 (A04 ticket 10), a rounded square with a check, as the proposal's
  // 권장 boards draw it.
  today: [{ rect: [4, 4.5, 16, 16, 3.5] }, { path: 'M8.5 12.5l2.5 2.5 4.5-5' }],
  chat: [{ path: 'M4 5h16v11H9l-5 4z' }],
  users: [
    { circle: [9, 8, 3] },
    { path: 'M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6' },
    { circle: [17, 9, 2.5] },
    { path: 'M16.5 14c2.5.3 4.5 2.4 4.5 5' },
  ],
  flag: [{ path: 'M5 21V4' }, { path: 'M5 4h12l-2.5 4L17 12H5' }],
  // The 새내기 가이드's, apart from 퀘스트's flag (P06 ticket 124).
  compass: [{ circle: [12, 12, 9] }, { path: 'M15.5 8.5l-1.9 5.1-5.1 1.9 1.9-5.1z' }],
  user: [{ circle: [12, 8, 4] }, { path: 'M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8' }],
  plus: [{ path: 'M12 5v14' }, { path: 'M5 12h14' }],
  send: [{ path: 'M4 12 20 4l-6 16-3-7z' }, { path: 'M11 13l9-9' }],
  pin: [{ path: 'M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z' }, { circle: [12, 10, 2.5] }],
  clock: [{ circle: [12, 12, 9] }, { path: 'M12 7v5l3 2' }],
  lock: [{ rect: [5, 11, 14, 10, 2] }, { path: 'M8 11V8a4 4 0 0 1 8 0v3' }],
  x: [{ path: 'M6 6l12 12' }, { path: 'M18 6 6 18' }],
  // Three dots in a column: a screen's ⋮ menu (P06 ticket 198).
  more: [{ circle: [12, 5, 1] }, { circle: [12, 12, 1] }, { circle: [12, 19, 1] }],
  check: [{ path: 'M5 12l5 5 9-10' }],
  bus: [{ rect: [5, 4, 14, 13, 2] }, { path: 'M5 11h14' }, { path: 'M8 20v-3' }, { path: 'M16 20v-3' }],
  calendar: [{ rect: [4, 5, 16, 16, 2] }, { path: 'M4 10h16' }, { path: 'M9 3v4' }, { path: 'M15 3v4' }],
  camera: [{ path: 'M4 8h3l2-3h6l2 3h3v11H4z' }, { circle: [12, 13, 3.5] }],
  image: [{ rect: [3, 4, 18, 16, 3] }, { circle: [9, 10, 1.8] }, { path: 'M21 16l-5-5-9 9' }],
  search: [{ circle: [11, 11, 7] }, { path: 'M20 20l-4-4' }],
  route: [{ path: 'M12 3 20 20l-8-4-8 4z' }],
  book: [{ path: 'M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2z' }, { path: 'M4 19V5' }],
  // Not one of the design system's: the 공부공간 layer's open book, as the canvas's `Main` board draws it.
  bookOpen: [
    { path: 'M12 6.8C10.4 5.5 8 5 3.5 5.2v12.6c4.5-.2 6.9.3 8.5 1.6 1.6-1.3 4-1.8 8.5-1.6V5.2C16 5 13.6 5.5 12 6.8z' },
    { path: 'M12 6.8v12.6' },
  ],
  meal: [
    { path: 'M7 3v8' },
    { path: 'M4 3v5a3 3 0 0 0 6 0V3' },
    { path: 'M7 11v10' },
    { path: 'M17 3c-2 1.5-3 4-3 7h3v11' },
  ],
  qr: [
    { rect: [4, 4, 6, 6, 1] },
    { rect: [14, 4, 6, 6, 1] },
    { rect: [4, 14, 6, 6, 1] },
    { path: 'M14 14h2v2h-2z' },
    { path: 'M18 18h2v2h-2z' },
    { path: 'M14 20h2' },
    { path: 'M20 14v2' },
  ],
  info: [{ circle: [12, 12, 9] }, { path: 'M12 11v6' }, { path: 'M12 7.5v.5' }],
  alert: [{ path: 'M12 3 2 20h20z' }, { path: 'M12 10v4' }, { path: 'M12 17v.5' }],
  layers: [{ path: 'M12 3 3 8l9 5 9-5z' }, { path: 'M3 13l9 5 9-5' }, { path: 'M3 17.5l9 5 9-5' }],
  // Not one of the design system's: the `Onboarding` frame draws it on the field that opens a list.
  chevronDown: [{ path: 'M6 9l6 6 6-6' }],
  // Not one of the design system's: the `Main` frame draws it on the button that zooms out.
  minus: [{ path: 'M5 12h14' }],
  // Not the design system's: the `Main` frame draws them on the friend pill, on the buttons that collapse a list and
  // on the button that opens the Quest list on the whole screen.
  chevronRight: [{ path: 'M9 6l6 6-6 6' }],
  // Not the design system's: the frames draw it on the back button of a screen above the tabs.
  chevronLeft: [{ path: 'M15 6l-6 6 6 6' }],
  chevronUp: [{ path: 'M6 15l6-6 6 6' }],
  // Not the design system's: the `Profile` frame draws it on the button that opens 알림.
  bell: [{ path: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z' }, { path: 'M10 20.5a2 2 0 0 0 4 0' }],
  expand: [{ path: 'M14 4h6v6' }, { path: 'M10 20H4v-6' }, { path: 'M20 4l-7 7' }, { path: 'M4 20l7-7' }],
  // Not the design system's: the `Party` frame draws them on a Sub Quest's edit button and on the Leader's Avatar.
  edit: [{ path: 'M4 20h4L19 9l-4-4L4 16z' }, { path: 'M13.5 6.5l4 4' }],
  crown: [{ path: 'M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z' }],
  // Not the design system's: the 파티 member row's 친구 추가 (two people, so it is not the mirror of the other) and
  // 내보내기.
  usersPlus: [
    { circle: [8.5, 8, 3] },
    { path: 'M2.5 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4.1 1.6' },
    { circle: [15.5, 8.5, 2.5] },
    { path: 'M19 15v6' },
    { path: 'M16 18h6' },
  ],
  userMinus: [{ circle: [8.5, 8, 3] }, { path: 'M2.5 20c0-3.3 2.7-6 6-6 1.6 0 3 .6 4.1 1.6' }, { path: 'M16 18h6' }],
  // Not the design system's: the `Profile` frame draws them on the timetable versions' 이름 바꾸기 and 이 시간표 삭제.
  pencil: [{ path: 'M4 20h4L19 9l-4-4L4 16z' }],
  trash: [{ path: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3' }],
  // Not the design system's: the `Party` frame draws them on the button that pauses and plays the official banner.
  pause: [{ path: 'M9 5v14' }, { path: 'M15 5v14' }],
  play: [{ path: 'M7 5l12 7-12 7z' }],
  // Not the design system's: the ☆ of a Global Event, filled for a Favorite Event.
  star: [{ path: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z' }],
  // Not the design system's: the `Events` frame draws it on "원문 보기".
  globe: [
    { path: 'M11 3a9 9 0 1 0 9 9' },
    { path: 'M2 12h12' },
    { path: 'M11 3a14 14 0 0 0-3.6 9 14 14 0 0 0 3.6 9' },
    { path: 'M11 3a14 14 0 0 1 3 5' },
    { path: 'M16 3h5v5' },
    { path: 'M21 3l-7 7' },
  ],
  // Not the design system's: the answer frame draws them on 그만 (filled), on "이전 답" in the AI input, and on
  // "새 대화" beside the pill.
  stop: [{ rect: [7, 7, 10, 10, 2] }],
  history: [{ path: 'M3.5 12a8.5 8.5 0 1 0 2.5-6' }, { path: 'M3.5 3.5V8H8' }, { path: 'M12 8v4l3 2' }],
  chatPlus: [{ path: 'M4 5h16v11H9l-5 4z' }, { path: 'M12 8v5' }, { path: 'M9.5 10.5h5' }],
  // The 새내기 가이드's quests and the facts of their guides, as the canvas's boards draw them.
  idcard: [
    { rect: [2, 5, 20, 14, 1] },
    { circle: [8, 11, 2] },
    { path: 'M5 16.5c.6-1.4 1.7-2 3-2s2.4.6 3 2' },
    { path: 'M14 10h5' },
    { path: 'M14 14h4' },
  ],
  bowl: [{ path: 'M3 11h18a9 9 0 0 1-18 0z' }, { path: 'M8 21h8' }, { path: 'M14 3l-3 8' }, { path: 'M19 4l-6 7' }],
  box: [{ path: 'M21 8l-9-5-9 5 9 5 9-5z' }, { path: 'M3 8v8l9 5 9-5V8' }, { path: 'M12 13v8' }],
  laptop: [{ path: 'M5 5h14v10H5z' }, { path: 'M2 19h20' }],
  grade: [{ path: 'M9 11l3 3 8-8' }, { path: 'M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9' }],
  spark: [
    { path: 'M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z' },
    { path: 'M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z' },
  ],
  download: [{ path: 'M12 3v12' }, { path: 'M7 10l5 5 5-5' }, { path: 'M5 21h14' }],
  moon: [{ path: 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z' }],
  cross: [{ path: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z' }],
  heart: [
    {
      path: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z',
    },
  ],
  art: [{ path: 'M3 3h18v18H3z' }, { path: 'M3 16l5-5 4 4 3-3 6 6' }, { path: 'M15.5 8.5h.01' }],
  music: [{ path: 'M9 18V5l12-2v13' }, { circle: [6, 18, 3] }, { circle: [18, 16, 3] }],
  mountain: [{ path: 'M8 3l4 8 5-5 5 15H2z' }],
  bank: [
    { path: 'M3 10h18' },
    { path: 'M12 3l9 5H3z' },
    { path: 'M5 10v8' },
    { path: 'M9.5 10v8' },
    { path: 'M14.5 10v8' },
    { path: 'M19 10v8' },
    { path: 'M3 21h18' },
  ],
  phone: [{ rect: [5, 2, 14, 20, 2] }, { path: 'M11 18h2' }],
  monitor: [{ path: 'M3 4h18v12H3z' }, { path: 'M8 20h8' }, { path: 'M12 16v4' }],
  arrowRight: [{ path: 'M5 12h14' }, { path: 'M13 6l6 6-6 6' }],
  // Two overlapping sheets, the back one up and to the right: 친구 추가's copy of the User's Friend ID.
  copy: [{ path: 'M9 9V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-4' }, { rect: [3, 9, 12, 12, 2] }],
} as const satisfies Record<string, readonly Stroke[]>;

export type IconName = keyof typeof ICONS;

function isIconName(name: string): name is IconName {
  return name in ICONS;
}

export const ICON_NAMES: readonly IconName[] = Object.keys(ICONS).filter((name): name is IconName => isIconName(name));

// An icon a server's answer names, such as a Tutorial Quest's: the flag for a name the app does not draw.
export function iconOrFlag(name: string | undefined): IconName {
  return name !== undefined && isIconName(name) ? name : 'flag';
}

function strokeElement(stroke: Stroke, key: number): ReactElement {
  if ('path' in stroke) {
    return <Path d={stroke.path} key={key} />;
  }
  if ('circle' in stroke) {
    const [x, y, r] = stroke.circle;
    return <Circle cx={x} cy={y} key={key} r={r} />;
  }
  const [x, y, width, height, corner] = stroke.rect;
  return <Rect height={height} key={key} rx={corner} width={width} x={x} y={y} />;
}

interface IconProps {
  name: IconName;
  // In points. 22 in the bottom navigation, 18 to 20 in buttons and pins, 12 to 16 in badges and meta lines.
  size?: number;
  // The colour of the text the icon sits in.
  color?: string;
  // Set when the icon stands alone and carries meaning: it becomes the accessible name. Without it a screen reader
  // skips the icon.
  label?: string;
  // Filled with the colour, as a Favorite Event's star is.
  filled?: boolean;
  testID?: string;
}

// What a screen reader gets: the label of an icon that stands alone, nothing of one beside its text. The web has its
// own attributes for this and warns about React Native's.
function screenReaderProps(label: string | undefined): object {
  if (Platform.OS === 'web') {
    return label === undefined ? { 'aria-hidden': true } : { 'aria-label': label, role: 'img' };
  }
  if (label === undefined) {
    return { accessible: false, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' };
  }
  return { accessible: true, accessibilityLabel: label, accessibilityRole: 'image', importantForAccessibility: 'yes' };
}

export function Icon({
  name,
  size = 20,
  color: tint = color.ink,
  label,
  filled = false,
  testID,
}: IconProps): ReactElement {
  const strokes: readonly Stroke[] = ICONS[name];
  return (
    <Svg
      {...screenReaderProps(label)}
      fill={filled ? tint : 'none'}
      height={size}
      stroke={tint}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      testID={testID}
      viewBox="0 0 24 24"
      width={size}
    >
      {strokes.map((stroke, index) => strokeElement(stroke, index))}
    </Svg>
  );
}
