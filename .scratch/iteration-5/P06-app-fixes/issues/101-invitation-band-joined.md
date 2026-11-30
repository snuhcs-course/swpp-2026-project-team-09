# 101: A received invitation's 파티 band draws no two stretches of one start

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (JavaScript, over EAS Update).

## What was wrong

The user's phone (2026-11-30) logged "Encountered two children with the same key, `busy-2026-11-30T16:30:00+09:00`" on pressing a row of 오늘's 답할 것: a received invitation opened as the 파티's scene, band 16:30–18:30, a busy bar from 16:30 with "16:45 일정 끝". The scene's band is the app's own (`partyBandOf`, `features/party/party-scene.ts`, #840): it cut each of the User's own items to the band's range one by one, so two items that began before 16:30 were both cut to 16:30 and sent apart. Ticket 98 (PR 865) merged before this part of it.

## What changes

- `partyBandOf` joins the User's stretches after cutting them to the range, those that overlap or touch made one; the scene's stretches carry no words, so nothing is lost.

## Acceptance criteria

- [x] `party-scene.unit` (+1, red first): stretches that overlap or touch once cut to the band's range are one.
- [ ] Checked on the phone after the Release.

## Comments
