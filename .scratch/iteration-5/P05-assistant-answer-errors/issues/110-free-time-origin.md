# 110: "수업 사이에 갈 수 있는 파티 있어?" counts from where it can before it asks

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only; no app change.

## What happens now

On 2026-11-30 at 13:0x the user, at home, asked "수업 사이에 갈 수 있는 파티 있어?". His morning Class has no Place, and his next Class is at 15:30. The answer was only "지금 어디에 계신지 알려 주세요. …", with nothing to press. findFreeTimeEvents never reads the request's position. It counts only from the Place of the item before the gap, and with none it answers `needs` (`free-time/tool-parts.ts` `neededOf`), which became a bare question.

## What to build

When the item before a gap has no Place, findFreeTimeEvents counts as the meal does:

- the Place of the position on campus, for a gap from now (`originOf`, gathering.ts, shared, not copied);
- else the next item's Place.

It names that place as `countedFrom`, which the model says in a clause. It asks only when there is neither, and then puts 지도에서 고르기 under the question.

findMealRestaurants, a card tool whose reviewed label expects `needs` before, is unchanged.

## Acceptance criteria

- [x] Unit test `free-time-origin-fallback`: the next item's Place, the position on campus, and the ask with the picker. Red on Main.
- [x] `free-time-judgement.integration`: 34 of 34, labels unchanged.

## Comments
