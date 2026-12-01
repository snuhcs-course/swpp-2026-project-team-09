# 170: Cards over the map on the glass panel (trial)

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

Not changed yet: the answer sheet's white fade and floor at its bottom, and other surfaces (the input, the lists, the chips).

## Acceptance

- [ ] On his phone: the map card and the answer sheet in glass, and his decision (가, 나 or 다).

## Comments
