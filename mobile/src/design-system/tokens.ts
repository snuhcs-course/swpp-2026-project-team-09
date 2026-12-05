/*******************************************************************************
 * AI-generated with Claude
 *
 * 2026-10-05  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Opus 5.5   prompted by AhnJinYoung
 * 2026-10-06  Fable 5.1  prompted by fyoon46
 * 2026-10-17  Opus 5.5   prompted by Jaehyun0320
 * 2026-10-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-01  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-04  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-15  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-18  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-25  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-26  Opus 5.5   prompted by fyoon46
 * 2026-11-27  Opus 5.5   prompted by TaeHyun79
 * 2026-11-27  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by fyoon46
 * 2026-11-28  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-28  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-29  Opus 5.5   prompted by Jaehyun0320
 * 2026-11-29  Opus 5.5   prompted by AhnJinYoung
 * 2026-11-30  Opus 5.5   prompted by fyoon46
 * 2026-12-01  Opus 5.5   prompted by fyoon46
 * 2026-12-02  Opus 5.5   prompted by fyoon46
 * 2026-12-05  Opus 5.5   prompted by fyoon46
 ******************************************************************************/

import type { IconName } from './icon';
import type { TextStyle } from 'react-native';

// The tokens of the team's design system "SNU Now", under its names. Light theme only: the design system has no dark
// theme. A component takes every colour, space, radius, size and text style from here.

export const color = {
  snuBlue: '#001A72',
  snuBluePressed: '#00114F',
  blue600: '#2A4BA8',
  blue100: '#DDE4F6',
  blue50: '#EEF2FB',
  // A chosen day, hour or minute: a pale navy with a navy line and navy words, calmer than a solid navy block (P06
  // ticket 86).
  chosenSoft: '#E8ECF8',
  chosenLine: '#B9C4E6',
  surface: '#FFFFFF',
  surfaceSubtle: '#F5F6F9',
  surfaceSunken: '#ECEEF3',
  scrim: 'rgba(14, 19, 48, 0.40)',
  // Lighter, behind a panel that floats over the map, which stays in sight under it.
  scrimLight: 'rgba(14, 19, 48, 0.12)',
  // Darker, for a tour that dims all but one control so that it stands out.
  scrimStrong: 'rgba(14, 19, 48, 0.64)',
  border: '#E2E5EC',
  borderStrong: '#858CA0',
  ink: '#0E1330',
  inkMuted: '#555C74',
  inkSubtle: '#8A90A3',
  // The frames' faint words of an empty list, such as "결과 없음".
  inkFaint: '#858CA0',
  onPrimary: '#FFFFFF',
  focusRing: '#3D63D6',
  me: '#2F6BFF',
  friend: '#177A4B',
  friendSoft: '#E3F3EA',
  party: '#B63A07',
  partySoft: '#FDEDE4',
  private: '#0E7383',
  privateSoft: '#E1F2F4',
  quest: '#865600',
  questSoft: '#FBF1D9',
  officialSoft: '#E6EAF5',
  live: '#0B7A55',
  danger: '#C42B2B',
  dangerSoft: '#FCE8E8',
  warning: '#9A5200',
  warningSoft: '#FDF1E0',
  // The 식당 layer's coral (changelog 11.24 § 4-5), dark enough for white words on it (4.96:1): its button, a 식당's
  // card and the chat's restaurant cards. The pin itself is the lighter `pinDining`.
  svcDining: '#C4452C',
  svcDiningSoft: '#FCEBE6',
  // A meal answer's Restaurants on the map and in its list (P04 ticket 85, the user's "3안"): coral and its soft ground.
  // The same coral as `svcDining`, kept as their own tokens so the meal answer's marks stay put if the layer's colour changes.
  meal: '#C4452C',
  mealSoft: '#FCEBE6',
  svcShuttle: '#6B46C1',
  svcShuttleSoft: '#EFEAFB',
  svcStudy: '#0369A1',
  svcStudySoft: '#E3F1FA',
  // The 식당 layer's pin, as the changelog of 11.24 (§ 4-5) colours it. 공부공간 keeps `svcStudy` for its pin too: the
  // changelog's sky sank into the map's light-blue campus.
  pinDining: '#EE6A4C',
  // A meal Plan's way on to the next fixed thing, a lighter band under the way there (P04 ticket 76). On foot, a mid
  // blue at about half of `snuBlue`'s strength, at least 3:1 against the map's light blue campus, where a paler blue
  // sank into it. By the shuttle, the purple of `svcShuttle` at about a third, which stands apart by its hue. Opaque,
  // so that a band that crosses itself stays one colour.
  routeOn: '#5679E4',
  routeShuttleOn: '#C9B0EE',
  // The Tour's (P09) own: the gold of the lit thing's ring, the chapter label and the done steps' dots, its deeper
  // shade, the warm paper of the guide's bubble and sheets, and the words "밝은 곳을 눌러 봐" on it.
  tourGold: '#F2C14E',
  tourGoldDeep: '#E9A920',
  tourPaper: '#FFFDF7',
  tourHint: '#8A6A10',
} as const;

// A 4-point grid. The key is the design system's step: space[4] is `space-4`, 16 points.
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40 } as const;

export const radius = { sm: 6, md: 12, lg: 16, xl: 24, full: 999 } as const;

export const size = { touchMin: 48, button: 52, appBar: 56, bottomNav: 64, avatar: 40, pin: 36 } as const;

export const shadow = {
  card: '0 1px 2px rgba(14, 19, 48, 0.06), 0 1px 1px rgba(14, 19, 48, 0.04)',
  float: '0 4px 16px rgba(14, 19, 48, 0.14)',
  sheet: '0 -4px 24px rgba(14, 19, 48, 0.12)',
  // Above the main screen's bottom navigation, as the `Main` frame draws it: the sheet's shadow, lighter.
  nav: '0 -4px 24px rgba(14, 19, 48, 0.08)',
  // Under a card that floats over the map, as the `Main` frame draws it: the floating shadow, darker.
  mapCard: '0 4px 16px rgba(14, 19, 48, 0.18)',
  // Under a person's marker on the map, as the `Main` frame draws it: 3 down. The marker's fill is turned by 45°
  // and its shadow with it, so the offset is given against the turn.
  markerTurned: '-2px 2px 4px rgba(14, 19, 48, 0.35)',
  // Under the name below a marker on the map, as the `Main` frame draws it.
  mapName: '0 1px 3px rgba(14, 19, 48, 0.25)',
  // Under a place's dot on the map.
  dot: '0 1px 4px rgba(14, 19, 48, 0.35)',
  // Under the bottom navigation's round tab in the middle while it is filled, in the key colour, as the proposal's
  // 권장 boards draw it (A04 ticket 09).
  navAction: '0 4px 12px rgba(0, 26, 114, 0.28)',
  // Under the same tab while it is white with its navy ring, lighter.
  navRound: '0 2px 8px rgba(0, 26, 114, 0.16)',
  // Around a small mark that sits on the map itself, as the `Main` frame draws it: the dot of a Friend's row and the
  // round of a Quest's row. A white ring of 2 over a soft shadow.
  mapMark: '0 0 0 2px #FFFFFF, 0 1px 4px rgba(14, 19, 48, 0.25)',
  // Around a Quest's round on the map, lighter than `mapMark`, as the changelog of 11.24 (§ 4-1) and the `Main` board
  // draw it: a white ring of 2 at 80% over a soft shadow.
  mapQuestMark: '0 0 0 2px rgba(255, 255, 255, 0.8), 0 2px 8px rgba(14, 19, 48, 0.14)',
  // Around the rail that joins the Quest list's rows, as the `Main` frame draws it: a white ring of 1.5.
  mapRail: '0 0 0 1.5px #FFFFFF',
  // Under a floating button in the key colour, as the `Main` frame draws "활성 파티": the floating shadow, darker.
  floatKey: '0 4px 16px rgba(14, 19, 48, 0.24)',
} as const;

// The translucent rings the design system's styles draw around a mark. Its token file gives them no names.
export const halo = {
  // Around the User's own position: the `me` colour at 16%.
  me: 'rgba(47, 107, 255, 0.16)',
  // Around the dot of Location Sharing that is on: the `live` colour at 18%.
  live: 'rgba(11, 122, 85, 0.18)',
  // Around merged study pins, the `Main` board's see-through outer round: the study colour at 20%, with a rim of it
  // at 25%.
  study: 'rgba(3, 105, 161, 0.2)',
  studyRim: 'rgba(3, 105, 161, 0.25)',
} as const;

// The one mark of the map (P06-128), as the map-marks design of 2026-11-30 sets it. Three sizes, each across its white
// ring; the glyph and the Bold number inside each (a dot holds none). A chosen or pressed mark is drawn at `chosen`, the
// standard size since P06-163 (a far mark grows to it, a dot stays a dot), and takes a halo of `halo.width` in its own ink at `halo.alpha` outside its ring. Every dimmed mark is
// `dimmed`. A candidate not chosen is pale: its kind's soft ground in a rim of `candidateRim` in its ink. The shuttle's
// rounded square is rounded by `squareRound` of its side. The signals sit at fixed corners of the mark's inside: the
// red dot and a glyph badge at the upper right, the count at the lower right. A chip on the map is `chip` high.
export const mapMark = {
  size: { dot: 14, small: 24, normal: 32, chosen: 32 },
  glyph: { dot: 0, small: 12, normal: 16, chosen: 16 },
  number: { dot: 0, small: 11, normal: 13, chosen: 13 },
  ring: 2,
  candidateRim: 1.5,
  squareRound: 0.28,
  // A shuttle stop on the route: a rounded square, as it was before the map mark (the owner, 2026-12-01), its side across
  // the white rim and its rounding. 14, the set's smallest, on trial; it was 13.
  stop: { side: 14, round: 3 },
  halo: { width: 6, alpha: 0.26 },
  dimmed: 0.45,
  shadow: '0 1px 3px rgba(14, 19, 48, 0.32)',
  chosenShadow: shadow.dot,
  badge: {
    dot: { side: 12, inset: -3 },
    glyph: { side: 16, inset: -5, text: 10 },
    count: { height: 18, minWidth: 20, padding: 4, edge: 1.5, bottom: -7, right: -11, text: 11 },
    edge: 2,
    shadow: '0 1px 3px rgba(14, 19, 48, 0.3)',
  },
  chip: { height: 24, text: 12 },
} as const;

// The glass layer's surfaces, as the changelog of 11.24 (§ 5-1) sets their grounds and its Mf5Kit board draws the
// rest: the shadows, the map chip's rim, and `line`, the thin light line along a surface's top. Only `Glass`
// (glass.tsx) reads them: a screen names a level and never these values.
export const glass = {
  // Every surface over the map, the side panels, the cards and the sheets: the line, the board's floating shadow
  // (between `shadow.float` and `shadow.mapCard`), and white at 90% where the panel is not blurred, the friend panel's
  // white, which the owner found quiet over the map (P06-170, on trial; it was 80%, A04-03).
  panel: { ground: 'rgba(255, 255, 255, 0.9)', shadow: '0 4px 16px rgba(14, 19, 48, 0.16)' },
  // A whole screen over the map, such as the Quest list (A04 ticket 08): blurred as a panel, and where nothing blurs
  // the panel's white, 90%, as every surface over the map (P06-170).
  screen: { ground: 'rgba(255, 255, 255, 0.9)' },
  // Chips, boxes, white buttons and light coloured chips inside a panel: white, so that they stand out on an unblurred
  // panel's 90% (P06-170; it was 90% on a panel of 80%, A04-03).
  inner: { ground: color.surface },
  // A grey input field inside a panel: the key colour at 5%.
  field: { ground: 'rgba(0, 26, 114, 0.05)' },
  // A small chip that stands on the map itself, such as a walk's minutes: white at 60%, a rim, a light shadow.
  mapChip: {
    ground: 'rgba(255, 255, 255, 0.6)',
    rim: 'rgba(255, 255, 255, 0.75)',
    shadow: '0 4px 14px rgba(14, 19, 48, 0.12)',
  },
  // The black chip of a time and a place ("10:45 301동"): the ink at 48%.
  darkChip: { ground: 'rgba(14, 19, 48, 0.48)' },
  line: 'inset 0 1px 0 rgba(255, 255, 255, 0.85)',
} as const;

// The hatch over the part of a time card's span that runs into the User's own item: the restaurant marks' red (the
// user's 가안, 2026-11-30, red chosen over grey).
export const overlapHatch: string = color.meal;

// The colour of a person: a status's dot on an Avatar, a row's dot in the friend list and the rim of a person's
// marker on the map. `on` is a Friend whose position is shared, `member` a member of the User's Party who is not a
// Friend.
export const presence = {
  on: color.live,
  off: color.inkSubtle,
  member: color.party,
} as const;

// The colours of a row of the Quest list, on the map and on the whole screen, as the changelog of 11.24 (§ 4-1) sets
// them: a class's round and kicker in the muted ink; every Party's round in the key colour, told apart by its icon, and
// its kicker near-black.
export const questTone = {
  class: { round: color.inkMuted, kicker: color.inkMuted },
  open: { round: color.snuBlue, kicker: color.ink },
  closed: { round: color.snuBlue, kicker: color.ink },
  alone: { round: color.snuBlue, kicker: color.ink },
} as const;

// The 새내기 가이드's own colour, a rose on its soft ground (the user's choice of 2026-11-30), apart from the key navy
// and every kind's tone: its pill, its 편의기능 tile, its list's head, its pins and its marks on the map.
const guideRose = { ink: '#C2357F', soft: '#FCE8F1' } as const;

// One colour means one thing, the same on every screen (the user's rule of 2026-11-28): each kind's ink, the soft
// ground under it, and the icon that names the kind where one does, so that a kind is never told by colour alone.
// The time colour is for times alone: a time card's words and span, and the time on a flag or a row. Late is for what
// cannot be done in time, a warning alone. Event and party share the navy for now: whether they part is one line. A
// meet answer keeps the navy its candidates have, undecided. `dropped` is what could not be done, as a step not done:
// its number on `ink`, a small mark on the map in `soft`.
export const kindTone = {
  meal: { ink: color.meal, soft: color.mealSoft, icon: 'meal' },
  study: { ink: color.svcStudy, soft: color.svcStudySoft, icon: 'bookOpen' },
  event: { ink: color.snuBlue, soft: color.blue50, icon: 'calendar' },
  party: { ink: color.snuBlue, soft: color.blue50, icon: 'users' },
  meet: { ink: color.snuBlue, soft: color.blue50, icon: 'user' },
  class: { ink: color.inkMuted, soft: color.surfaceSunken, icon: null },
  shuttle: { ink: color.svcShuttle, soft: color.svcShuttleSoft, icon: 'bus' },
  time: { ink: color.quest, soft: color.questSoft, icon: null },
  late: { ink: color.danger, soft: color.dangerSoft, icon: 'alert' },
  dropped: { ink: color.inkSubtle, soft: color.border, icon: null },
  // The 새내기 가이드's places in a scene (P06 ticket 145).
  guide: { ink: guideRose.ink, soft: guideRose.soft, icon: 'compass' },
} as const satisfies Record<string, { ink: string; soft: string; icon: IconName | null }>;

export type ToneKind = keyof typeof kindTone;

// The 새내기 가이드's look (P06 ticket 60): its rose alone as its accent, with the greys of `color`. `round` is the map
// pill's.
export const tutorialTone = {
  ink: guideRose.ink,
  words: color.ink,
  ground: color.surface,
  border: color.border,
  round: guideRose.soft,
  // The grey of what is not there yet.
  idle: '#EEF0F5',
  // The faint chevron and arrows.
  faint: '#A9B0C4',
  // The rows of an online step.
  rowsGround: '#F5F7FB',
  rowsLine: '#C9D0E0',
  link: color.blue600,
} as const;

// A Tutorial Category's colours: the same for every one, the guide's rose, so that a category is told by its name and
// its quests' icons alone (P06 ticket 60 took out the five colours the canvas's boards drew).
export const tutorialCategoryTone = guideRose;

export type TutorialCategoryTone = typeof tutorialCategoryTone;

// The colours of a class in the timetable, by its place in it, as the `Profile` frame draws the week: the first class
// navy, the eighth navy again.
export const classColors = ['#001A72', '#0E7383', '#865600', '#6B46C1', '#B8336A', '#0369A1', '#4D7C0F'] as const;

// The rounds of 알림's rows, as the `Profile` frame draws them: an icon on its tinted ground. `navy` for a Party
// opened and a Friend Request, `invitation` for an invitation to 파티, and `request` for requests to join.
export const noticeTone = {
  navy: { ink: color.snuBlue, ground: color.blue50 },
  invitation: { ink: color.quest, ground: '#FFF4D6' },
  request: { ink: color.party, ground: color.partySoft },
  // What did not go the User's way, such as a declined request to join: told without a colour of its own.
  muted: { ink: color.inkMuted, ground: color.surfaceSunken },
} as const;

// On a fill of the key colour, as the `Main` frame draws "활성 파티": the dot that says the Party is live, the ring
// around it, and the second line's white at 85%.
export const onKey = {
  live: '#5FE0A8',
  liveRing: 'rgba(95, 224, 168, 0.28)',
  textMuted: 'rgba(255, 255, 255, 0.85)',
  // A count beside a label, as in the friend pill: white at 80%.
  textSubtle: 'rgba(255, 255, 255, 0.8)',
} as const;

// Around text that sits on the map itself, so that it stays readable over any ground: the `Main` frame's white
// glow. The frame also strokes the text in white, 3 wide; React Native has no stroke for text and one shadow, so
// the glow alone is drawn.
export const textHalo = {
  textShadowColor: 'rgba(255, 255, 255, 0.95)',
  textShadowOffset: { width: 0, height: 0 },
  textShadowRadius: 6,
} as const satisfies TextStyle;

// Over a photo, as on the loading screen: white at the frame's strengths, and the shade that keeps it readable.
export const onPhoto = {
  textMuted: 'rgba(255, 255, 255, 0.85)',
  textSubtle: 'rgba(255, 255, 255, 0.8)',
  track: 'rgba(255, 255, 255, 0.25)',
  textShadow: 'rgba(0, 0, 0, 0.35)',
  scrim:
    'linear-gradient(rgba(0, 26, 114, 0.25) 0%, rgba(14, 19, 48, 0.05) 35%, rgba(14, 19, 48, 0.35) 65%, rgba(0, 16, 64, 0.85) 100%)',
} as const;

// The sign-in screen's round button, as its frame draws it: a wide shadow in the key colour over a close one. No
// shadow of the design system is this deep.
export const signInButton = {
  shadow: '0 12px 32px rgba(0, 26, 114, 0.18), 0 2px 6px rgba(14, 19, 48, 0.08)',
} as const;

// The 행사 tab's colour, as the `Events` frame draws it, which no token of the design system names: the words of a row's
// time and place and of an event's description, between `ink` and `inkMuted`. The frame's light blues of the chosen
// filter and of "모집 중인 파티" (#E3EAFB) and of a row opened from elsewhere (#F1F4FB) are drawn in `blue100` and
// `blue50`, a step of the design system's from each.
export const eventTone = {
  words: '#3A4060',
} as const;

// One font file per weight, loaded under these names by the root layout. React Native picks a weight by the family's
// name, so a style sets fontFamily and never fontWeight.
export const font = {
  regular: 'Pretendard-Regular',
  medium: 'Pretendard-Medium',
  semiBold: 'Pretendard-SemiBold',
  bold: 'Pretendard-Bold',
} as const;

// The eight text styles. A letter spacing is the design system's em value times the font size.
export const text = {
  display: { fontFamily: font.bold, fontSize: 28, lineHeight: 36, letterSpacing: -0.56 },
  titleLg: { fontFamily: font.bold, fontSize: 22, lineHeight: 30, letterSpacing: -0.33 },
  title: { fontFamily: font.semiBold, fontSize: 18, lineHeight: 26, letterSpacing: -0.18 },
  bodyLg: { fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: font.semiBold, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
  micro: { fontFamily: font.semiBold, fontSize: 11, lineHeight: 14, letterSpacing: 0.11 },
} as const satisfies Record<string, TextStyle>;

// The text of the main screen's lists and buttons over the map, as the `Main` frame draws it: sizes and weights that
// the eight styles lack.
export const mapText = {
  // A row's name or title.
  rowTitle: { fontFamily: font.bold, fontSize: 15, lineHeight: 20 },
  // The line under it.
  rowLine: { fontFamily: font.semiBold, fontSize: 12, lineHeight: 16 },
  // The line over a Quest's title.
  rowKicker: { fontFamily: font.bold, fontSize: 11, lineHeight: 14, letterSpacing: 0.11 },
  // "오늘 일정 없음".
  empty: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18 },
  // The title of the answer frame's pick.
  buttonTitle: { fontFamily: font.bold, fontSize: 14, lineHeight: 18 },
  // The two lines of "활성 파티".
  smallTitle: { fontFamily: font.bold, fontSize: 12, lineHeight: 16 },
  smallLine: { fontFamily: font.medium, fontSize: 10, lineHeight: 13 },
} as const satisfies Record<string, TextStyle>;

// The text of the 행사 tab and its sheet, as the `Events` frame draws it and P06 ticket 15 made the list's smaller: sizes
// the eight styles lack. The frame's weight 800 is drawn in Bold, the heaviest the app loads.
export const eventText = {
  // The day of the month in the date column, and the month and day name under it.
  day: { fontFamily: font.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.44 },
  dayLine: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
  // The source over the 관련 행사 picker's title.
  source: { fontFamily: font.medium, fontSize: 13, lineHeight: 18 },
  title: { fontFamily: font.bold, fontSize: 16, lineHeight: 23, letterSpacing: -0.24 },
  // The time and the place, in the regular weight as a 파티 card's lines are (P06 ticket 166).
  line: { fontFamily: font.regular, fontSize: 13, lineHeight: 18 },
  // The filters, chosen and not.
  filter: { fontFamily: font.medium, fontSize: 16, lineHeight: 22 },
  filterChosen: { fontFamily: font.bold, fontSize: 16, lineHeight: 22 },
  // "모집 중인 파티 {n}", and "함께 갈 파티 찾기".
  party: { fontFamily: font.bold, fontSize: 13, lineHeight: 18 },
  partyFind: { fontFamily: font.semiBold, fontSize: 13, lineHeight: 18 },
  // The detail sheet: its title and the description. Its time and place are `InfoLine`s, as a 파티's are.
  sheetTitle: { fontFamily: font.bold, fontSize: 21, lineHeight: 29, letterSpacing: -0.315 },
  description: { fontFamily: font.regular, fontSize: 14, lineHeight: 22 },
} as const satisfies Record<string, TextStyle>;
