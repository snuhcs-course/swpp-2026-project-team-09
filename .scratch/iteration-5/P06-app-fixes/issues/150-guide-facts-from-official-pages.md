# 150: Every 새내기 가이드 item has facts and a link from official pages

Status: ready-for-human
Blocked by: nothing.

Native files: none. Migrations: none. Releases: the server (content only).

## What was wrong

The Assistant answers a question about a 새내기 가이드 item from that item's `facts`. When the facts don't say, it answers "확인되지 않아요" with the item's link. Four items (s-card, kwanjeong, admin-shuttle, art-museum) had no facts. Two of them (kwanjeong, admin-shuttle) also had no link, so even "확인되지 않아요" had no page to point to. Other items left out points a new student asks about, and body lines carried hours and rules with no source.

## What changes

- `main-server/content/tutorial.yaml`: 37 facts read on official pages on 2026-12-01, each with its source and check date. kwanjeong and admin-shuttle get their official page as a link. Body lines that no public official page supports are marked `*unsourced*`, as the file already marks one. Points no official page states are named in each item's "Left out" comment.
- The two 2026 exam-period facts of the night shuttle state their end ("2026년 12월 14일까지"). The schema has no expiry, so they need removing after that day.
- `test/tutorial-facts.unit.test.ts` (new, red first): every quest has a fact and a link; every fact has a web source and a check date no later than today; the exam-period facts state their end. `tutorial-content.unit.test.ts`: the 관정 quest's served links now start with its own link.

## Acceptance criteria

- [x] `tutorial-facts.unit` fails on Main for the four items without facts and the exam-period wording, and passes with the content.
- [x] `tutorial-content.unit` and `tutorial-mock-copy.unit` pass.
- [ ] Not checked with a model.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 30 minutes across one session and seven page-reading subagents (estimate).
- Tokens: the subagents used about 580k tokens. The main session's input, output, cache reads and cache writes could not be read from this session; ask the orchestrator for its session totals.
