# 106: One head for the single card and the place's card

Parent: [P06 spec](../spec.md)
Status: ready-for-human
Blocked by: None.

Native files: none. Releases: an app OTA update only.

## What happens now

Since ticket 92 a place where several things stand opens a card whose head is a row of tabs (kind icon, a name cut by letters, an underline), with ★ and ✕ at their own heights. The user on 2026-11-30 (`notes-ko/handoff/event-card-detail`, "새 권장 · 하나짜리 카드의 머리를 그대로"):

- The names are cut after a few letters even where room is left.
- The gaps between the tabs, ★ and ✕ differ, and the icons do not stand on one line.
- The chosen thing's whole name can be read nowhere.

## What changes

| Place                         | Was                                                | Now                                                                                                          |
| ----------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| The place's card's head       | a tab per thing, underlined, ★ and ✕ after the row | the single card's head: the chosen thing's big round, its kind and its name on one line, cut by width        |
| The other things at the place | tabs with icon and name                            | small soft rounds in their kind's tint, before ✕, named by their whole title; a press chooses that thing     |
| ★                             | before ✕ on an event                               | right after the name, for an event only (a 파티 has nothing to keep yet)                                     |
| ★, the small rounds and ✕     | different sizes and offsets                        | one 40 dp cell each (44 dp touch area), on the big round's centre line                                       |
| The single card's head        | name on up to two lines, ✕ at the top corner       | the same head without small rounds, one line                                                                 |
| An event's buttons            | 같이 갈 사람 찾기                                  | 자세히 보기 · 같이 갈 사람 찾기, two equal cells; 자세히 보기 opens the 행사 tab's detail sheet over the map |
| A 파티's buttons              | 파티 열기 / 참여하기 / 길찾기                      | 자세히 보기 (its 모집글, or its room for a 비공개 파티) beside the same button, two equal cells              |
| A press on the name           | nothing                                            | what 자세히 보기 opens                                                                                       |

`SegmentedTabs` loses the icon, `fit` and sideways scroll that ticket 92 gave it; the 파티 tab and 메뉴 keep it as before.

## Acceptance

- [ ] A small round chooses its thing: the head, the big round and the lines become that thing's, and the others keep the kinds' order (`main-place-group`, changed; `place-tabs.unit`, new case).
- [ ] ★ only for an event; none for a 식당 or a 도서관 (`card-head.unit`, new).
- [ ] The name is one line, cut at its end (`card-head.unit`).
- [ ] An event's card has 자세히 보기 and 같이 갈 사람 찾기 in two equal cells, and 자세히 보기 and the name open the event's detail sheet (`map-event-card`, new cases).
- [ ] The single card has no small rounds (`card-head.unit`).
- [ ] Checked on the phone at font scale 1.0 and 1.3 after the Release.

## Comments
