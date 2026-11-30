# 115: Two app integration tests that were written by reading follow the app: a row's scene and the room's end row

Status: ready-for-human

Native files: none. Migrations: none. Releases: none; only the app's tests change.

## What was wrong

Three cases failed on `5.0/Main` (`cc87e7b51`), run locally one file at a time. Neither PR that added them ran them.

- `main-controls` "opens the Quest's scene on the map: a Party's row" and "…: a Shared Quest's row" (P06 ticket 89, PR 855) expect the address `/main`. The app opens the scene by `?scene=<id>` and clears the parameter, and the test router still prints a cleared parameter's name: `/main?scene=undefined`. `notifications`, `party-gone` and `notification-links` accept `?card=undefined` for the same reason.
- `room-keyboard` "stands right above the keyboard, with nothing pinned under it" finds the end row by "파티 나가기" or "없애기". P06 ticket 90 (PR 843) wrote that pattern in the same change that named the Leader's row "파티 없애기".

The app is right in both: the scene opens with 관리, and the room's last row reads 파티 없애기.

## What changes

- `main-controls` matches `/^\/main(?:\?scene=undefined)?$/u`.
- `room-keyboard`'s end row is "파티 나가기" or "파티 없애기".

## Acceptance criteria

- [x] The three cases pass locally.

## Comments
