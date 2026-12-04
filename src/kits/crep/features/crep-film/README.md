# The film and the line

| | |
|---|---|
| Feature id | `crep-film` |
| Plan | starter |
| Config | `hero.film`: `label`, `wide` and `tall` (each `src` .mp4, `poster`, `width`, `height`); `hero.credit?`; `crep.line` (service ids) |
| Files | `crep-film.njk`, `.css`, `.js` |

## What it does
The shop's own clip is the first thing on the page: the wide cut on a laptop, the upright cut (as filmed for TikTok) on
a phone. Under it one line says a service, its lowest price and the day a pair dropped off today comes back, and moves
on to the next service every seven seconds.

## Rules
- The still paints first; the film loads after the page and never with reduced motion or Save-Data. Pause stops both
  the film and the line (WCAG 2.2.2).
- "Back by" counts the shop's open days from the next time it is open: on a closed day or after closing, the count
  starts from the next open day. It is never early. Prices are the shop's.
- Nothing is ever set on top of the film. No brand logo or name in frame: crop it out or use another clip.
