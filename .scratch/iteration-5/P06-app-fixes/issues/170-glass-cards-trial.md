# 170: One glass for every surface over the map

Status: needs-triage
Blocked by: none.

Native files: none. Migrations: none. Releases: an app OTA update only.

## What was asked

The owner (2026-12-01) wants to see the cards over the map in glass on his own Android phone before deciding: "우선 한번 글래스로 바꿔보고 내 휴대폰으로 확인을 해서 판단해보고 싶어." The proposal page "유리 재질의 지도 카드" drew three options:

- 가: glass, which on Android is white at 80% with no blur;
- 나: white;
- 다: glass where the phone can blur, white elsewhere.

The design tokens already say that cards and sheets over the map are the glass panel.

## What changes (trial)

The map card (`CardFrame`, `card.tsx`) and the AI answer's sheet (`OpenCard`) draw their surface through the shared `Glass` panel instead of their own white and shadow. On Android, and on iOS before 26, that is white at 80% with the light line and the panel's shadow. On iOS 26 it is Liquid Glass.

One glass for every surface over the map: the owner compared the trial with the friend panel, which he found quieter. The friend panel drew 90% white through the `inner` level, a chip's, while the cards drew the panel's 80%. Now the side panel uses the `panel` level too. The panel's white is 90% everywhere. A chip inside a panel (`inner`) is solid white, so that it still stands out. The friend panel also has a dark scrim behind it, because it is modal. The cards are not modal, so they have none.

### Every surface over the map (the owner: "항상 90%로 할 수 있도록 해줘")

The owner approved the trial's 90% and asked for it everywhere. These surfaces now take the panel's white, line and shadow, through `Glass` or, where a view cannot be wrapped, the shared `glassPanel` style:

- every full screen over the map: the `screen` level's white is now the panel's 90%, where it was 85%;
- the answer sheet with its band, floor and fade;
- the time card and its caret, and the steps card (`CARD_FACE`, the steps bar);
- the mark's card and the asked examples;
- the AI input bar, the context chip and the mention list;
- the zoom control, the layers button and menu, the Quest list pill, and the made Quest's line;
- the first-run card, the interests hint, and both room consent notices;
- the bottom sheet.

Each kept its own corners and layout; their own shadows (`float`, `mapCard`) gave way to the panel's one. Chips and buttons inside a panel stay solid white, the `inner` level. 내 일정's name tag takes the map chip's 60%, where it had its own 50%. The question list and the past chats wait for #968, which rewrites both; they follow it. The bottom navigation stays white: it is the app's frame on every tab, not a surface over the map.

## Acceptance

- [x] His decision on the trial: 90% glass everywhere over the map.
- [ ] On his phone: every surface in the list above at the same 90%.

## Comments
