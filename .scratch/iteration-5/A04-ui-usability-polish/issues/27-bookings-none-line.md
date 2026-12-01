# 27: 오늘's 예약 stays on screen with no booking

Parent: [A04 spec](../spec.md)
Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the app (an EAS Update).

## What changes

- [11](11-kwanjeong-bookings-in-today.md) hid the 예약 section when the User has no booking, except right after its own 로그인 on that visit, when it said "예정된 관정도서관 예약이 없어요" once.
- Decided on 2026-12-01: with no booking the section stays, with its header "예약" and that one line, on every visit. No button is added to the line.
- While the bookings are read the section stays hidden, as before, so nothing flashes. It then comes in as 오늘's other sections do, which have no motion of their own.
- `loggedInHere` in `screens/today/bookings.tsx` goes. The 로그인 line, the 다시 시도 line and the tickets are unchanged.
- The section is one more child of the page's body, whose `gap` is the page's section gap, so the gaps to 오늘 일정 above and 지난 알림 below stay that gap.

## Acceptance criteria

- [x] `today-bookings.integration`: with no booking the section says "예정된 관정도서관 예약이 없어요" with no button. Fails before.
- [x] `today-bookings.integration`: after its 로그인 finds none, the line stays the next time 오늘 comes to the front. Fails before.
- [x] `today-bookings.integration`: after a cancel from 예약, back on 오늘 the ticket is gone and the line shows. Fails before.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 45 minutes in one session, most of it waiting on jest under the Mac's load (an estimate).
- Tokens (an estimate from the session's context, no subagents): input about 3.7M, of which about 3.5M cache reads and 0.15M cache writes; output about 15k.
