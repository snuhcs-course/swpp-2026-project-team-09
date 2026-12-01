# 176: One form for a building's name, and Friends at one point as a pill of faces

Status: ready-for-human
Blocked by: 173 (#974; built on its head, whose `buildingLine` is this form).

Native files: none. Migrations: none. Releases: an app OTA update, and the main server for its labels.

## What was wrong

These are from the owner, 2026-12-01, on the proposal pages "건물 이름과 겹친 얼굴" and "얼굴 글자와 얼굴 알약".

- A building was named in three forms. Some were the name with the number in brackets ("학생회관 (63동)", "문화관(73동)"). #974 used the number first ("85동 수의과대학"). Words a person wrote ("301동 앞") were the third.
- Friends who share only the building they are in all stand at its one point, so two of them covered each other whole.

## What changes

- **One form for a building's name, number first:** "85동 수의과대학", "63동 학생회관식당", "62-1동 관정관". The owner chose 나 over 가 ("수의과대학 (85동)").
  - The server has one `buildingLabelOf` (`place-naming.ts`). It is used for a restaurant card's place, a study building's label, a way's Place gone to, 관정관's label in the study-group answer, and the room-request and seat-stay labels.
  - The app's `buildingLine` was already this form. The library's done card uses it too.
  - Words a person wrote stay as written.
- **A pill of faces:** Friends at exactly one point are one pill of their faces, as the pill of several kinds holds its kinds.
  - It shows three faces at most, and "+N" for the rest. The owner chose three, as the kinds' pill has.
  - A face is the map's face round, 32 close and 24 far, with the same two letters.
  - A press opens the first face's card, whose head has a small face round for each other. This is how a place's things switch.
  - Faces only near each other stay apart, and a face never joins a place's mark.
  - `withFaceGroups` (`face-groups.ts`), `MapFacePill`, and a `faces` mark and look. A person is a card choice of the kind `person`.
- **From the owner's emulator check (2026-12-01):**
  - The pill is drawn among the Avatars, so it stands over a place's mark, as one face does.
  - A face in a card's head is 32, as large as a place's round and "+N".
  - No name stands under a face on the map, as none stands under a place. The card says who it is and how old the position is.
  - A pill's "+N" is a mark's number in size, 13 close and 11 far, in the faces' pill and the kinds' pill alike.

## Acceptance

- [x] The server's labels take the number first (`study-lookup.unit`, `way-lookup.unit`, `way-deadline.unit`, `way-already-there.unit`, `way-shuttle-estimate.unit`, `study-plan.unit`, `place-card-here.unit`).
- [x] Faces at one point are one group, opened on the first face with a round for each other. One face, faces near each other, and a place at the point stay apart. The pill draws three faces and "+N" (`face-groups.unit`).
- [x] The pill stands among the Avatars; a face in the head is a place's round's size; no name under a face; "+N" is a mark's number (`face-groups.unit`).
- [x] On the emulator with the mock: the pill near and far, its card, and the fixes (`emulator-shots/176/01-08`).
- [ ] On the phone: building names in the new form after a Release.

## Comments

### Agent usage (2026-12-01)

- Agent time: about 3 hours over this session, an estimate.
- Tokens: not measured apart from the session's other tickets (#969, #974), which shared it.
