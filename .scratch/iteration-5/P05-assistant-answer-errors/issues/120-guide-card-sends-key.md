# 120: The app sends a guide card's key beside its name

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: ticket 119 (#934) on the main server, released before this app: an older server refuses `card`.

Native files: none. Releases: the app, after the main server.

## What happens now

A question asked from a card goes as words only, "「name」(kind)에 대해: …". The main server of ticket 119 reads `context.card`, but no app sends it.

## What changes

- `CardContext.sent`, an optional `OpenCard` (`{ kind: 'guide', key }`): a card the main server knows by its key. The guide's card (P06 guide-map work) sets it in `contextOfCard`.
- A message sent with that card attached keeps it on its bubble (`SaidOf.card`, beside `tapped` and `mentions`), and the requests that send that message last, 다시 시도 included, carry it as `context.card`.
- No card sets `sent` yet, so nothing is sent until the guide's card does.

## Acceptance

- [x] `card-sent.unit`.

## Comments
