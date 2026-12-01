# The term card (SCH-3)

| | |
|---|---|
| Feature id | `school-term` |
| Plan | plus and above |
| Config | `schoolTerms`: `items` `[{ id, name, starts, ends, halfTermFrom?, halfTermTo?, exeatFrom?, exeatTo?, openMorning?, carols? }]`, `words` `{ starts, ends, halfTerm?, exeat?, openMorning?, carols? }` each `{ label, note? }`; `openDays.items` (optional one-off dates) |
| Files | `school-term.njk`, `.css`, `.js`; logic in `src/kits/school/lib/school.js` (unit-tested) |

## What it does
The term running today (or the next to start): its name, one line ("Week 13 of 15. Sixth Form morning in 5 days."), a
plain bar filled to today, every date of the term in a grid (past ones quiet, the next one marked), the next two terms
named and one calendar file of all three terms. The script re-works it on the day.

## Rules
- Every date and word is the school's own. A kind of date with no word in `words` isn't shown.
- On a demo, `src/demo/dates.js` moves each term by whole years until it ends today or later (weekdays and gaps kept),
  and `openDays.items` by weeks.
