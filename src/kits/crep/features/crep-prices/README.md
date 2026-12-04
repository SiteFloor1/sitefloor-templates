# Prices by service and material

| | |
|---|---|
| Feature id | `crep-prices` (CREP-1) |
| Plan | starter |
| Config | `crep.materials`, `crep.services` (each `prices` per material and `days`); `sections.prices.title?` |
| Files | `crep-prices.njk`, `.css` |

## What it does
The shop's services down the side, its materials across the top, a price where it does that work on that material and
the open days it takes. On a phone each service is a block with its prices in a line.

## Rules
- A blank cell means the shop doesn't do that work on that material; screen readers hear "not offered".
- Prices marked `from` say "from". Nothing is worked out or rounded.
