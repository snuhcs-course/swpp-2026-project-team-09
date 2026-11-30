# 111: PR 890's review: 이 only after two syllables, and "수업 사이" on a named day

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: the main server only.

## What happens now

PR 890 (P05 ticket 109), now merged, had two review points:

- **"영이랑 밥" picked the wrong Friend.** With no Friend 영이, "영이" was cut to 영, which matched 이영희, so a meal was planned with someone the User never named. "민이" matched every 민수, 민준 and 박민 the same way.
- **"내일 수업 사이" could be read as today.** The rule defined "수업 사이" as a gap of today.

## What to build

- Drop the 이 only when at least two syllables are left, as in "지은이".
- "수업 사이" is a gap of that day (today when none is named). The clause about nothing being left holds for that day too.

## Acceptance criteria

- [x] `alpha-rules.unit`: "영이" finds nobody; the rule names that day. Both cases red on Main.

## Comments
