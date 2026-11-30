# 102: A step of the User's own is busy for its whole time

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: P05 ticket 101 (PR 863), which this PR carries.

Native files: none. Releases: the main server and the app's JavaScript (EAS Update).

## What happens now

Every planner reads the User's day from `UserDayService.itemsOn`. There, a held Sub Quest longer than 3 hours is busy for only 30 minutes (`busyEnd`), so a study or meal plan can land inside a 13:00–17:00 파티 the User made. A step that started the day before and runs into the day is not on it at all. Found in the own-day hunt (P05 ticket 97).

The user's decision (2026-11-30): "3시간 넘는 내 퀘스트는 퀘스트 전체 시간으로 바쁨 처리해야지."

## What changes

- A step of the User's own with a start and an end is busy for its whole time, however long (`stepItemsOn`).
- One that started the day before and runs into the day is on it from 00:00 to its end. So is the app's seat time bar (`fixedOnDay`).
- The attending step of a Global Event keeps its rule: it is on the day it starts, and when it is longer than 3 hours or has no end it is busy for 30 minutes. An own step with a start and no end, kept from before P06 ticket 86, is busy for 30 minutes too.
- `SubQuestContent` carries `attending`.
- One reviewed label follows the decision: `parties-held-quests-busy` loses its 16:20–17:00 gap after 공모전 작업 (15:50–19:30).

## Acceptance

- [x] Own steps over 3 hours and from the day before are busy as above, and the attending step is not changed (`own-step-busy.unit`, new; failing before).
- [x] The app's seat bar has a step from the day before from 00:00 (`booking-day.unit`; failing before).

## Comments
