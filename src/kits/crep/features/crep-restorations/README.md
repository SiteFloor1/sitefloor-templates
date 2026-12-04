# Restorations (page)

| | |
|---|---|
| Feature id | `crep-restorations` |
| Plan | plus (a page: `restorations`) |
| Config | `restorations`: `items` `[{ id, name, text, service? }]` (`service` = a `crep.services` id, for its price and days), `cant?`, `note?`; `restorationsPage` `{ title, intro? }` |
| Files | `crep-restorations.njk`, `.css` |

## What it does
The work crep cleaners charge most for: repaints, re-dyes, sole touch-ups. Each in the shop's own sentence with its
price and days taken from the price list, then a plain list of what the shop doesn't do, then "Can you save these?".

## Rules
- No before and after pairs on a demo; on a client site only the shop's own matched photographs of one pair.
- Prices come from `crep.services`, so the page can't disagree with the price list.
