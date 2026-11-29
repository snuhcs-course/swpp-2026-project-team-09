# 100: The judgement suite compares only the fields a label writes

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: nothing; a test change only.

## What happens now

After P05 ticket 97 (PR 850), `5.0/Main`'s push CI fails `test/free-time-judgement.integration.test.ts` on about 17 cases. Ticket 97 added fields to the 공강 tools' results: each item's `kind`, `needs.kind`, and a gap's or a library slot's `beforeKind` / `afterKind`. The reviewed labels in `eval/p4/cases/` don't write those fields, and the suite compared each result to its label with `toEqual`. Every case whose result named an item failed.

## What changes

- The suite cuts what a tool answered down to the fields its label writes (`asLabelled`) before it compares. Every field the label writes is still compared exactly, and a list keeps its length, so the labels mean what they meant. A field that only describes an item no longer breaks a label.
- The reviewed label files are left as they are.

## Acceptance

- [x] `free-time-judgement.integration.test.ts` passes: 34 of 34 locally, after failing on Main's push CI.
- [x] No other integration test compares getMyDay, findFreeTimeEvents or findLibraryFreeSlots results exactly. The one that did, `assistant-library-chat`, was updated in PR 850.

## Comments
