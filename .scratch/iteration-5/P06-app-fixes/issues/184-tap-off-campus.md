# 184: A building pressed off campus measures from the main gate

Status: ready-for-human

Native files: none. Migrations: none. Releases: the main server first, then the app's OTA update.

## What was wrong

The owner's phone off campus after midnight, 2026-12-02: a building's card had no way line at all. The app has never sent a tap its position or a reason off campus, so the main server measured from the last item that ended that day, and once none had, from nowhere.

## What changes

- `POST /assistant/taps` takes an optional `locationMissing`, as a question does; off campus the way starts at the main gate. The tap's schema moves to `dto/tap.dto.ts`.
- The app sends `locationMissing: 'off-campus'` when the phone is off campus, and only then, as a main server before this refuses the key.

## Acceptance

- [x] `assistant-taps.integration` "A building pressed off campus" and `server-assistant.integration` "says the User is off campus", each failing first.
- [ ] On the phone after the Release: off campus, a building's card says "정문에서 걸어서 N분 · HH:MM 도착".

## Comments

### Agent usage (2026-12-02)

- Agent time: about 40 minutes, an estimate.
- Tokens: not measured apart from the session's other tickets.
