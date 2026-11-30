# 125: A library call that meets "session ended" confirms it before the app logs out of the library

Status: ready-for-human

Native files: none. Migrations: none. Releases: an app OTA update only.

## What happens now

The app owner's phone on 2026-11-30: right after booking a 관정도서관 seat in the chat, 오늘 says there is no booking and asks for the library login again ("관정도서관에 로그인하면 예약이 보여요").

Every library call goes through one place, `sender` in `mobile/src/library/client.ts`. Whenever a call came back `sessionEnded`, `sender` cleared the "logged in" flag at once. The hidden view's call script reports `sessionEnded` for HTTP 999, any redirect, a reply that is not JSON, and JSON `null` or a primitive. The transport also reports it for any page load off `/NEW_SNU_BOOKING/pc/`, and that page state stays "ended" until the view is mounted again or the page is reloaded. With the flag cleared, the hidden view unmounts and every later call fails as `noSession` without asking the site. So one stray reply to one read logged the whole app out of the library, though the site's session may still have worked. The booking's read back (`bookedStart`), 오늘, 내 예약 and the map's seat counts all go through `sender`.

Which call cleared the flag on the phone is not known: nothing logged it. A real end of the site's session is the other possibility, and it must still show the login line.

## What changes

`sender` confirms a `sessionEnded` before it clears the flag: it loads the hidden page afresh (`reloadPage`, which also leaves an "ended" page) and runs the login's own check. Calls that meet `sessionEnded` together share one check. Only the site's own "log in" in answer to the check clears the flag; a check with no answer keeps it.

| A call that meets `sessionEnded`                                 | Was                       | Now                                                          |
| ---------------------------------------------------------------- | ------------------------- | ------------------------------------------------------------ |
| A read; the check passes                                         | flag cleared, login asked | sent again once, its answer returned, flag kept              |
| A read; the check passes, the read fails again                   | flag cleared              | `network`, flag kept                                         |
| A write (`setRoomBooking`, `setCancelBooking`); the check passes | flag cleared              | never sent again; `network`, as a timed-out write, flag kept |
| Any call; the check gets no answer (`network`)                   | flag cleared              | `network`, flag kept; the next `sessionEnded` checks again   |
| Any call; the site answers the check with its "log in"           | flag cleared              | flag cleared once, `sessionEnded`                            |
| Any call; the flag was cleared meanwhile                         | flag cleared again        | `sessionEnded`, no check                                     |

## Acceptance

- [x] A read whose first answer is `sessionEnded` while the check passes resolves with its list and keeps the flag (`library-read-confirm.unit`, failing before).
- [x] The same with the site answering the check with its "log in" clears the flag and fails as `sessionEnded` (`library-read-confirm.unit`, failing before).
- [x] A check that gets no answer (`network`) keeps the flag and fails the read as `network`, and the next call that meets `sessionEnded` checks again (`library-read-confirm.unit`, failing before; #906's review).
- [x] Two reads failing together run one check (`library-read-confirm.unit`, failing before).
- [x] A write that meets `sessionEnded` is not sent again (`library-read-confirm.unit`).
- [x] The hidden view's "ended" page is loaded again and the call goes through (`library-read-confirm.unit`, failing before).
- [x] A seat booked in the chat whose read back meets `sessionEnded` once shows on 오늘 as a ticket, not the login line; a real end still shows the login line (`today-bookings-after-chat.integration`, the first failing before).

## Comments

### Agent usage (2026-11-30)

- Agent time: about 1 hour 35 minutes in one session (an estimate), most of it running the affected test files one at a time; this includes #906's review round.
- Tokens: an estimate, since the session reports only its context, about 250k at the end. Input about 14M, of which about 13M cache reads and about 0.4M cache writes; output about 60k. No subagents.
