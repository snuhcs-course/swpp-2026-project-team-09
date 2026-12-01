# 171: The room's two stale integration tests

Parent: [P06 spec](../spec.md)
Status: done

Blocked by: none.

Native files: none. Releases: none; tests only.

## What happens now

Two integration tests of the 파티 room fail on `5.0/Main`. They also fail at the commit that wrote them (PR 843, P06 ticket 90), so no later change broke them. Pushes to Main run no integration tests, so nothing caught them.

- `taken-alone-counts` ("asks before 파티 없애기 in the words every kind has"): its Quest taken alone is the picnic with three holders and an open policy, which a real Quest taken alone never has. So the room rightly asks with "멤버 2명의 일정에서도 사라져요. 모집글도 내려가요." and not "사라져요.".
- `room-cleaned` ("the words of the room, the same for every kind"): it opens a second room in the same render, and the test's router has no route to push there.

## What changes

- `taken-alone-counts`: the Quest taken alone is one the main server makes: the User its one holder, closed, capacity 1.
- `room-cleaned`: one room per test, the Quest taken alone and the 파티 as two cases with the same words and their own chip.

No app code changes.

## Acceptance

- [x] Both files pass locally; they failed before on `5.0/Main` and at PR 843.
