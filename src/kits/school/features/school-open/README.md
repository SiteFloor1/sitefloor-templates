# Open mornings and visits (SCH-1)

| | |
|---|---|
| Feature id | `school-open` |
| Plan | starter and above |
| Config | `schoolTerms` (each term's `openMorning`), `visits`: `message` (the visit request), `note?`; `openDays.items` (optional one-offs) |
| Files | `school-open.njk` (in the hero), `.css` |

## What it does
The next open morning, worked out from the school's own term dates, and "Book a visit", the school's visit request on
its booking channel. The look also shows the next open morning in its header and phone bar.
