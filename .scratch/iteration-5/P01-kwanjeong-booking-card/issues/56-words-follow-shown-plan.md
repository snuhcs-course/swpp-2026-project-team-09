# 56: The sentence under the map is about the Plan on screen

Parent: [P01 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: an app OTA update.

## What happens now

The user's check, 2026-12-01 (picture 286): he dragged the start of 수의대식당's lunch, and the card and the map label said "수의대식당 13:40", while the sentence under the map said "13:33에 동원관식당을 추천해요.". After a drag the app keeps the Plan the User moved on screen (`replaced`), but `recalculatedWords` built the sentence from the recalculated answer's first Plan.

## What changes

Once an answer is recalculated, the sentence speaks of the Plan on screen, for every kind that lists candidates:

- the reply's sentence stays when it names no other place and not the time the shown Plan had;
- otherwise one plain sentence of the shown Plan, with its time.

## Acceptance

- [x] `recalculated-words.unit`: picture 286's case and a sentence of the shown Plan kept, both failing before.
- [x] `meal-words.unit`: a recalculated answer on its second Plan, which had the reply's first place's sentence.

## Comments
