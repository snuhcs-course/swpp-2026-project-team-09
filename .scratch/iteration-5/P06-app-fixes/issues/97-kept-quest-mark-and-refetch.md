# 97: A Quest kept while its Party is on shows its last step, and a Party's end re-reads the Quests

Status: ready-for-human
Blocked by: P06 ticket 95 (PR 853), whose branch this is cut from.

Native files: none. Migrations: none. Releases: the app (JavaScript, over EAS Update); the main server is unchanged.

## What was wrong

PR 853's review (TaeHyun79, both read, not run):

- The main server keeps a Quest listed past its last end while its Party is on (ticket 95), but the app's `shownSubQuest` leaves out ended steps. For such a Quest the map drew no mark, and 내 파티's card and the room's head read "시간 미정" and "장소 미정".
- When the Party ends, only `party-changed` is sent, which the app answered with its Party, the parties and the positions, not the Quests. The other Holders' 내 파티 kept the Quest, now without a Party, until something else read the list.

## What changes

- `shownWhileOn` (`features/quests/kept-step.ts`): the step a Quest shows, or, once every step ended and while its Party is on, its last step by start that is not cancelled (the server lists the attending step first, PR 856 review). The map's marks and cards, 내 파티's card and the room's time and place box use it.
- `party-changed` also makes the app read its Quests again (`live/live-updates.tsx`), so every way a Party ends (turned off, the last member leaving, its Quest dropped) reaches every Holder. The app was chosen over a server signal because each end path sends its own `party-changed` after its own transaction.

## Acceptance criteria

- [x] `kept-quest-step.unit` (new): a Quest whose steps all ended shows its last step not cancelled while its Party is on, and none once it is off; a step still to come is shown either way.
- [x] `party-end-refetch.unit` (new): `party-changed` makes the app read its Quests again.
- [ ] Checked on the phone after the Release.

## Comments
