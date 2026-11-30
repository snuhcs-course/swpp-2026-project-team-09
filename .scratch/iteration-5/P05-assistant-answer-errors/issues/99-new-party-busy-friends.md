# 99: "+ 같이" on a new 파티 shows a busy Friend as busy

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the main server; the released app reads the field it already reads for a meal.

## What was wrong

Found by the AI-chat bug hunt (events, 파티, invitations, interests), by reading. A new 파티's answer (`planNewQuest`, "배드민턴 파티 만들어 줘" at 18:00) gave its time card's band lanes only, with no `others`, unlike a meal's and a meet's (`othersOf`). With no `band.others` the app's "+ 같이" picker falls back to the plain Friend list with no busy stretch (`people-picking.ts`), so 지은, in a Class 17:30–18:30, was offered among the free Friends, and picking her came back "그 시간엔 모일 수 없어요".

## What changes

- The new 파티's band carries `others`: each other Friend of the asker with their busy stretches over the band and the item they set out after, by the meal's `otherLane` and `setOutOf` (`recruiting/new-quest-answer.ts`, `withOthers`). The app's picker marks and orders them as it does for a meal.
- Their walk minutes are `null` (not known), as the new 파티's answer has no walking table. The app's picker then takes the phone's own guess of the walk, as for a Friend the server sent no lane for (`pickRowsOf`, PR 860's review): a free Friend keeps "걸음 4분", not "위치 모름".

## Acceptance criteria

- [x] `new-quest-answer.unit` (+1, red first): 지은 in a Class over 18:00 comes with that busy stretch and "38동 수업" as where she sets out after; 민수 with none.
- [x] `people-picking-where-from.unit` (+1, red first): a walk sent as null takes the phone's guess, after a Class too.
- [ ] Checked on the phone after the server is released.

## Comments
