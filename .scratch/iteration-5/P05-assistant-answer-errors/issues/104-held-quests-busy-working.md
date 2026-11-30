# 104: The working of `parties-held-quests-busy` follows P05 ticket 102

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: none.

Native files: none. Releases: nothing; eval notes only.

## What happens now

P05 ticket 102 (PR 864) changed the label of `parties-held-quests-busy`, following the user's decision "3시간 넘는 내 퀘스트는 퀘스트 전체 시간으로 바쁨 처리해야지." 공모전 작업 (15:50–19:30) is busy for its whole time, so the 16:20–17:00 gap is gone. Its working in `eval/p4/labels-working.yaml`, and the note in `eval/p4/labels-notes.md`, still say "over 3 hours, so busy 15:50–16:20" and "three gaps". Found in review of PR 864.

## What changes

- `parties-held-quests-busy` and `parties-next-gap`: the working says 공모전 작업 is busy for its whole time, and that there are two gaps.
- `labels-notes.md`: the note reads both gaps, and says why the third is gone.

## Acceptance

- [x] The label and its working agree; nothing else changed.

## Comments
