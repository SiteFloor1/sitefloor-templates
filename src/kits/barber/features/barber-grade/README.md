# barber-grade (barber kit, Signature)

The fade, read off the clipper grades. A rail of guard grades from the neck up (skin, 0, ½, 1, 1½, 2, 3, 4): the first
tap picks where the fade starts, the next where it ends. It says what to ask for ("Ask for a skin fade: skin at the
neck, blended up to a 2, longer on top."), the shop's own price and time for that cut, and the barbers the shop says
cut it most. The Book link carries the reading to the shop's booking channel.

Logic: `src/kits/barber/lib/grade.js` (unit tests: `tests/unit/grade.test.js`). A start or a zero at the neck is the
shop's skin fade; a half or more is its taper fade.

## site.json
```json
"fadeGuide": {
  "skin":  { "service": "skin",  "barbers": ["Kofi", "Rio"] },
  "taper": { "service": "taper", "barbers": ["Danny"] }
}
```
`service` is the id of one of the shop's `services`; `barbers` are names from `staff` (may be empty: then no claim is
made about who cuts it). Checked by `src/kits/barber/config.js`.

## Markup
The root has `display: contents`, so a look places `.grade-rail` and `.grade-read` in its own grid. The Sett look puts
the rail on the hero photograph. The template renders the starting reading (skin to a 2) on the server; without
JavaScript the rail does nothing and the reading still stands.
