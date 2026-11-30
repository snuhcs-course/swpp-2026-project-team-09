# 117: A 파티 answer's chosen row and mark open that 파티's scene

Parent: [P06 spec](../spec.md)
Status: in-progress
Blocked by: #883 (P06-107), which this builds on.

Native files: none. Releases: an app OTA update. No migration.

## What happens now

The user's phone on 2026-11-30 ("갈 파티 있어?"): "목록 누르거나 지도 위의 카드 누르면 장면이 나올 줄 알았는데 안나오네". In the framed 파티 answer no element opens the party scene: a list row only chooses its 파티, and the chosen label opens nothing. A dropped 파티's line names it by its time only ("13:00 파티 · 12:30 수업과 겹쳐요").

## What to build

- The meal answer's rule: a press on an unchosen row (or its mark) chooses it; the chosen row and the chosen label show "›", and a press on either opens that 파티's scene (the frame gives way, kept, and comes back on ✕ or back). Events answers keep what they do.
- A dropped 파티's line reads its title before the reason. "12:30" is the Class's own start (`user-day.service.ts` `classesOn`), so that part stays.

## Acceptance

- [ ] The chosen row opens the scene and shows "›"; an unchosen row only chooses; the chosen mark opens it with "›"; the dropped line has the title (`answer-party-scene-entry.unit`, 8).

## Comments
