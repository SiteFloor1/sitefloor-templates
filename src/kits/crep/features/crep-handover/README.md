# Bring them, or post them

| | |
|---|---|
| Feature id | `crep-handover` (CREP-2) |
| Plan | starter |
| Config | `handover`: `line` (one sentence for the home page), `dropOff` (text), `post` `{ text, steps [{ verb, text }], returnPost, note? }`; `sections.handover.title?` |
| Files | `crep-handover.njk`, `.css` |

## What it does
On the home page, one line: bring them or post them, with links to the posting steps and to hours and directions.
The drop-off sentence sits on Plan your visit above the hours; the posting steps are on Send by post, or on Plan your
visit where a site has no such page (Starter).

## Rules
- The shop's own words, hours and postage. No promise about the post that the shop hasn't made.
