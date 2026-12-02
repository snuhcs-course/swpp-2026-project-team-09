# 20: Beta: Friends made through a 파티, and Location Sharing changed

Parent: [P08 spec](../spec.md), [Beta additions](../spec.md#beta-additions) (rows 4 and 17)
Status: needs-triage
Priority: must (row 4), good (row 17)
Blocked by: 18 to ship; 19 for the properties' wider types if built first, else this ticket widens them

Native files: none. Releases: a main server Release.

## What happens now

- `friendship_creation_completed` is sent by `friendsMade` from `FriendsService.sendRequest` (crossed requests),
  `FriendsService.accept` and `InviteLinksService.accept`, with `how` only.
- A Friend Request by user id from a 파티's member rows is allowed only between two Holders of one Quest
  (`checkFellowHolders` in `src/friends/fellow-holders.ts`).
- Location Sharing changes in three places: the Master Switch (`LocationSharingService.setMasterSwitch`), a Friend's
  level (`FriendsService.setLevel`, `timetable`, `building` or `exact`) and the switch for the Party
  (`PartiesService.setSharing`). None sends anything.

## What to build

- **`same_party`** on `friendship_creation_completed`: whether the two hold one Quest (done or not) when the friendship
  is stored, read in the same transaction as the friendship and sent after the commit.
- **`location_sharing_changed`** for the User who changed it, after the commit: `what` `master`, `friend` or `party`;
  `on`; and `level` for `friend`. A change to the same value sends nothing.
- The README's "Usage data".

## Must not break

- The admin site's befriending, which sends nothing.
- The visibility announcements of the three changes.

## Acceptance criteria

- [ ] Two Holders of one 파티 who become Friends by a request from its member rows send `same_party` true for each; two
      by an Invite Link with no common Quest, false. (Integration tests.)
- [ ] Crossed requests carry `same_party` too. (Integration.)
- [ ] Each of the three changes sends one event with the right words; a repeated value sends none; a User who chose no
      sends none. (Integration.)
- [ ] No property names the Friend. (Unit test on the registry's types.)

## Comments
