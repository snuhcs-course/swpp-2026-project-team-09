# 26: Beta: `party_activated`, `party_entered` and the 한마디 saved

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 5 and 6)
Status: needs-triage
Priority: spare
Blocked by: 19 (the wider property types and the strangers' count)

Native files: none. Releases: a main server Release.

## What happens now

- A Party (활성 파티) is opened by `PartiesService.open` (`main-server/src/parties/parties.service.ts`) with its opener
  as its only member; it rings the Quest's other Holders (`QuestParty.activationTold`). Others enter by
  `PartiesService.join` and the Party's join requests and invitations. Nothing is sent.
- A Holder's 한마디 is written by `HolderNoteService.write` (`src/quests/holder-note.service.ts`). Nothing is sent.

## What to build

- **`party_activated`** for the opener, after the commit: `holders` (the Quest's Holders it rings, 0 for a Party
  without a Quest) and `strangers` (yes/no, any two of the Holders not Friends).
- **`party_entered`** for each member who enters later: `stranger_to_members` (yes/no, not Friends with at least one
  member already in).
- **`holder_note_saved`**: `visibility` of the Quest and `strangers_in_party` (yes/no). Never the note.
- README.

## Must not break

- The Party's signals and pushes.

## Acceptance criteria

- [ ] Opening a Party for a Quest of three, one pair not Friends, sends `holders` 3, `strangers` true. (Integration.)
- [ ] Entering by each way sends `party_entered` with the right yes/no. (Integration.)
- [ ] A 한마디 saved sends its event; one cleared sends nothing. (Integration.)

## Comments
