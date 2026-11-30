# 158: Every card over the map on the one button row, and three faults of the 파티 cards

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: none.

## What was wrong

The cards over the everyday map draw their buttons with one `Button`, but each card sets its own count, order, fill and width rule. On some cards the main button is on the left (일정 보기, 만나기, a building's first plan, 파티 활성화), on others it is on the right (자세히 보기 · 같이 갈 사람 찾기, 거절 · 수락). Widths come in five forms (equal by `flexBasis: 0`, equal by `flex: 1`, as wide as the words plus the rest, a ghost beside `flex: 1`, as wide as the words on the left). A building's card can show up to four cells.

The survey also found three faults:

- (a) The card of another person's recruiting 파티 shows "일정 보기". It looks for the scene only among the User's own Quests, so it can open nothing, and it pushes "참여하기" into the outlined cell.
- (b) A 파티 the User holds but does not lead reads "참여하기", but the press opens the room.
- (c) The map card's "참여하기" shows no busy state after the press. The scene's 참여하기 does.

## What changes

The card button rules the user approved on 2026-12-01:

1. A row has at most two cells. One cell takes the row's width; two cells are of one width. Each cell is 40 high, with its words on one line.
2. The main action is always on the right, filled navy. The other is on the left, outlined (more, or step back). A card with no main action has one outlined button.
3. A third action is not a third cell. It is a row of the card: its words and "›".
4. What cannot be undone (the consent notice's 철회) is outlined in the danger colour.

- `ButtonRow` and `ActionRow` (ticket 142) are the one part. A card names its `main` and `other` actions (`RowAction`), and the part decides the order, the fill and the width.
- `cardRow` (`screens/main/card.tsx`) is the one rule for the map card:
  - The card's own action is the main one.
  - The added action (a Friend's 만나기, a Quest's 일정 보기) is the other. Where there is none, 자세히 보기 is the other.
  - 길찾기 is never the main action beside another one.
- `placeActions` (`screens/main/place-card.tsx`): the first plan is the main one and the second is the other. 길찾기 takes the first place left. Each action after those is a row of the card.
- `usePartyOn` and `useMeet` hand their action to the row instead of drawing their own buttons.
- Fault (a): `withSceneAction` adds 일정 보기 only to a Quest the User holds (`QuestScene.owns`). The card of another person's recruiting 파티 is 자세히 보기 · **참여하기**.
- Fault (b): a holder's open 파티 card reads "파티 열기".
- Fault (c): `useMapJoin.cardOf` passes `busy`, and the card's main cell shows the dots.

Not changed: the head's small rounds and "+n"; the first-run card's words and steps; the 새내기 가이드's footer (`tutorial/`); the answer sheet's rows; the room-consent dialog.

### Every card, was → now

Main is in **bold**. "길찾기" keeps its place as a cell in this ticket, and 153 moves it to the place line.

| Card                                       | Was (left → right)                                                       | Now (left → right)                                                    |
| ------------------------------------------ | ------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| 행사                                       | 자세히 보기 · **같이 갈 사람 찾기**, equal                               | same                                                                  |
| Recruiting 파티 of others                  | **일정 보기** (as wide as its words) · 참여하기 (outlined, the rest)     | 자세히 보기 · **참여하기**, equal; busy while joining                 |
| Own open 파티, leader                      | **일정 보기** (words) · 파티 열기 (outlined)                             | 일정 보기 · **파티 열기**, equal                                      |
| Open 파티 held, not leader                 | **일정 보기** (words) · 참여하기 (outlined, opened the room)             | 일정 보기 · **파티 열기**, equal                                      |
| Closed 파티 / shared Quest                 | **일정 보기** (words) · 길찾기 (outlined)                                | 길찾기 · **일정 보기**, equal                                         |
| Own Quest held alone                       | **일정 보기** (words) · 길찾기 (outlined)                                | 길찾기 · **일정 보기**, equal                                         |
| 식당                                       | **메뉴 보기**, full                                                      | same                                                                  |
| 공부공간, no live seats                    | **길찾기**, full                                                         | same                                                                  |
| 공부공간 with live seats (관정관)          | **좌석 현황**, full                                                      | same                                                                  |
| Shuttle vehicle                            | **노선 보기**, full                                                      | same                                                                  |
| Shuttle stop, clusters, place group        | none                                                                     | none                                                                  |
| Friend (on the map, from the list)         | **만나기** (words) · 파티 만들기 (outlined), wraps                  | 만나기 · **파티 만들기**, equal                                  |
| Friend profile over an answer              | **파티 만들기**, full                                                    | same                                                                  |
| 파티 member, not a Friend                  | **파티 열기**, full                                                      | same                                                                  |
| 어디까지 보이나 (`SeenCard`)               | 바꾸기, outlined, as wide as its words                                   | 바꾸기, outlined, full                                                |
| 내 위치 (`MyCard`)                         | 바꾸기, outlined, as wide as its words                                   | 바꾸기, outlined, full                                                |
| Building: meal                             | **여기서 먹기** · 길찾기                                                 | 길찾기 · **여기서 먹기**, equal                                       |
| Building: events                           | **행사 보기** · 같이 갈 파티 · 길찾기, three cells                       | 같이 갈 파티 · **행사 보기**; row "길찾기 ›"                          |
| Building: meal and events                  | **여기서 먹기** · 행사 보기 · 같이 갈 파티 · 길찾기, four cells          | 행사 보기 · **여기서 먹기**; rows "같이 갈 파티 ›", "길찾기 ›"        |
| Building, nothing there                    | **길찾기**, full                                                         | same                                                                  |
| Building, failed                           | 다시 시도, outlined, as wide as its words                                | same                                                                  |
| Received invitation                        | 거절 · **수락**, equal                                                   | same (the part)                                                       |
| Own 파티's scene, not on                   | **파티 활성화** · 관리, equal                                            | 관리 · **파티 활성화**, equal                                         |
| Own Quest's scene, alone or Party on       | 관리, outlined, full                                                     | same (the part)                                                       |
| Recruiting 파티's scene                    | **참여하기**, full, busy                                                 | same (the part)                                                       |
| First-run card                             | 나중에 (text, as wide as its words) · **main** (the rest)                | 나중에 (outlined) · **main**, equal                                   |
| Consent notice                             | words, then 철회 outlined on the right, as wide as its words             | words, then 철회 outlined in the danger colour, full                  |

## Acceptance

- [x] The part's own rules are pinned in ticket 142.
- [x] The map card's rule is pinned: own main, added or 자세히 보기 other, never three, 길찾기 never main beside another action, join busy and done (`card-two-cells.unit`).
- [x] A building's actions: two cells and the rest as rows (`place-card-actions.unit`).
- [x] Fault (a): `quest-scene-action.unit`. It failed before because `withSceneAction` and `owns` did not exist; the old `withSceneLead` added 일정 보기 to every `party:` id.
- [x] Fault (b): `main-card.integration`, "reads 파티 열기…". It failed before: "참여하기" was shown.
- [x] Fault (c): `join-flow.unit`, "shows the map's card's 참여하기 as busy…". It failed before: no button was busy.
- [x] Found in review: a meet asked from a Friend's card was answered over the card that took its place, because the card's place stayed mounted. Each card now mounts on its own (`key`). Tested in `answer-meet.integration`, "drops the answer of a meet whose card gave way…", which failed before the key.
- [x] Found in review: the long-words check of the part (ticket 142) left out the row's padding and an action's icon. It now measures the cells inside the padding and counts the icon and its gap (`design-system/button-row.unit`). The first-run row stacks when "초대 링크 보내기" and its icon do not fit half the card.

## Comments

### Agent usage (2026-12-01)

One session (Opus 5.5) worked on tickets 142, 158 and 153 together. The figures cover all three, because they cannot be split apart reliably.

- Agent time: about 3.4 hours (18:08–21:33 UTC on 2026-11-30), an estimate. About 1.5 hours of it was test runs under heavy machine load. Roughly 0.8 hours went to 142, 1.9 hours to 158 and 0.7 hours to 153.
- Tokens: 976 input, of which 134,153,304 cache reads and 750,508 cache writes come on top; 343,360 output. No subagents.
