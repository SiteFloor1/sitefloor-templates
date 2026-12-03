# Bring them, or post them

| | |
|---|---|
| Feature id | `crep-handover` (CREP-2) |
| Plan | starter |
| Config | `handover`: `dropOff` (text), `post` `{ text, steps [{ verb, text }], returnPost, note? }`; `sections.handover.title?` |
| Files | `crep-handover.njk`, `.css` |

## What it does
Two short answers on the home page: when to drop a pair at the counter, with whether the shop is open right now from
its own hours, and that it can be posted from anywhere. With the Send by post page on, it links to the steps.

## Rules
- The shop's own words, hours and postage. No promise about the post that the shop hasn't made.
