# 189: A route belongs to its card

Status: ready-for-human
Blocked by: 185 (#983), built on its head.

Native files: none. Migrations: none. Releases: an app OTA update.

## What was wrong

The owner's phone, 2026-12-02: 길찾기 closed the card that said how long the way takes, toasted "…까지 길 안내", and a tap on the map almost never cleared the way.

## What changes

The owner chose 가 on the proposal "길찾기와 카드".

- 길찾기 keeps its card open and fits the way into the map above the card, by its laid-out height.
- No toast for a way drawn; the toasts that say why nothing was drawn stay.
- No marks of its own at the way's ends: a way is its lines; the ends are what already stands there (the selected dot, a mark, the User's own dot). Rounds were tried and taken out on his word, as the start round would sit on his own dot.
- The way goes with its card: ✕, a tap on empty map (which now closes the card), back, another card chosen.
- A second press asks nothing new and brings the whole way into view again.

## Acceptance

- [x] `main-route.integration`, `route-padding.unit`, and the swept `main-route-clear`, `building-card-buttons`, `building-press`, `answer-taken-alone`, `answer-lookup`.
- [x] On the owner's phone in the preview: "잘 되네".

## Comments

### Agent usage (2026-12-02)

- Agent time: about 2 hours, an estimate.
- Tokens: not measured apart from the session's other tickets.
