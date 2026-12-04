# The clean builder

| | |
|---|---|
| Feature id | `crep-builder` (CREP-6) |
| Plan | signature |
| Config | `crep`: `materials` `[{ id, name, photo }]`, `services` `[{ id, name, plural?, days, from?, prices: { <material>: pounds }, note? }]`, `order` `{ opener, dropOff, post }`, `note?`; `sections.builder` `{ title, need? }` (the two questions) |
| Files | `crep-builder.njk`, `.css`, `.js` |

## What it does
Two questions. "What are they made of?": a real photograph per material, tapped. "What do they need?": the shop's
services as rows that fill when tapped, each with its price on that material. The total and the day the pair comes
back are written as one sentence, and one button carries the order to WhatsApp.

## Rules
- A material's picture is a real photograph (the shop's own on a client site), never a render or a drawing.
- A service with no price for a material can't be chosen on it and says so.
- Prices marked `from` say "from" in the row, the sentence and the message.
- Rows are buttons (`aria-pressed`), never default tick-boxes.
