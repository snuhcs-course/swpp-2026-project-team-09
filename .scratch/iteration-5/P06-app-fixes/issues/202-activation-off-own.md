# 202: 활성화 끄기 is one button for everyone and turns off only the presser's own sharing

Parent: [P06 spec](../spec.md)
Status: ready-for-human (built on `5.0/P06-202-activation-off-own`, on top of `5.0/P06-198-room-view-only`; a preview
branch, no PR yet)
Blocked by: 198 (built on it, and through it on 190, 195 and 197).

Native files: none. Releases: an app OTA update. No main server change: one server test added.

## What happens now

The owner, 2026-12-03 03:25: "어 그렇게 확정해줘. 활성화 끄기를 했을 때 아무도 없으면 활성화 파티가 사라지는고." Today the
Party's Leader sees "활성화 끄기", which ends the Party for every member (`POST /parties/mine/end`), and the others see
"활성화에서 나가기" (`POST /parties/mine/leave`).

## What changes

| Was | Now |
|---|---|
| The Leader: "활성화 끄기" ends the Party for everyone; a member: "활성화에서 나가기" | One button, "활성화 끄기", for every member, the Leader too; it always leaves (`POST /parties/mine/leave`) |
| Two questions: "활성화를 끌까요? / 모든 멤버의 위치 공유가 멈춰요. …" and "활성화에서 나갈까요? / … / 나가기" | One: "활성화를 끌까요?" / "내 위치 공유만 멈춰요. 다른 멤버는 그대로예요." / 끄기, in the room and on the map's 활성 파티 for a Party with no Quest |
| Toasts "활성화를 껐어요" and "활성화에서 나왔어요 · 위치 공유 멈춤" | "활성화를 껐어요 · 내 위치 공유 멈춤" |
| Entering another Party while leading one ended it for everyone ("내가 켠 ‘…’ 활성화는 꺼져요.") | The User leaves it: "지금 참여 중인 ‘…’ 활성화는 꺼져요."; a refused entry says "‘…’ 활성화는 껐지만 새 파티에 들어가지 못했어요" |
| 삭제하기 by a Leader who leads the Party, and a Quest cancelled by words, ended the Party first | The User leaves it first; the main server closes the Party with the Quest (`LeaderService.end` → `QuestPartyService.close`) |
| `apiClient.endParty`, `ActivationView.leadsParty`, `OtherParty.leads`, `LeaveFirst = 'end'` | Removed from the app. The server route `POST /parties/mine/end` stays for older apps |

The main server already hands a leaving Leader's place to the member who entered earliest and deletes the Party when
its last member leaves (`quest-party.ts` `removeMember`); a test of exactly this case is added.

## Tests

- App, failing before the change: `room-joining.integration` (the Leader's button reads 활성화 끄기 and calls leave, never
  end; a member's reads 활성화 끄기 too, with the new question and toast).
- Swept: `room-activation`, `room-activation-master`, `room-wireframe` (switching from one's own Party), `room-people`
  (삭제하기 while leading), `answer-leave-quest`, `features/room-adapter-activation.unit`.
- Server: `party-leaving.integration` "활성화 끄기 by the Leader of a Party of two" (the other keeps sharing and leads; the
  last one ends it).
- Locally: lint, format and types clean; the tests run in CI (the owner's call: no local integration runs under load).

## Comments

### Agent usage (2026-12-03)

- Agent time: about 30 minutes, this session alone. It is an estimate.
- Tokens: the session's own totals are not readable from here.
