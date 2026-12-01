# 121: An answer from a tool's long text stays one or two short sentences

Parent: [P05 spec](../spec.md)
Status: ready-for-human

Blocked by: ticket 119 (#934), which it is built on.

Native files: none. Releases: the main server only.

## What happens now

The user, 2026-12-01: every Assistant answer is short and concise. The one rule on length, "Keep answers short, a few sentences or a short list", says nothing of a tool that returns a long text, such as a guide item with all its steps, a notice or a menu.

## What changes

The same rule, not a second one, goes on: when a tool returns a long text, answer only what was asked in one or two short sentences, and never retell the rest. The guide rule already points to it.

## Acceptance

- [x] `assistant-guide-card.unit` checks the clause in the built prompt.
- [ ] Not checked with a model.

## Comments
