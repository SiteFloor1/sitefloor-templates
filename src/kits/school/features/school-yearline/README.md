# The year line (SCH-5)

| | |
|---|---|
| Feature id | `school-yearline` |
| Plan | plus and above |
| Config | `admissions`: `jurisdiction` (`"england-wales"`), `entries` `[{ id, label, yearGroup, deadlines?: [{ id, label, day, month, yearsBefore, note? }], note? }]`, `note?`; `hero.question` |
| Files | `school-yearline.njk` (in the look's hero), `.css`, `.js`; logic in `src/kits/school/lib/admissions.js` (unit-tested) |

## What it does
The parent picks a date of birth in three boxes (no typing into a sentence). The answer names the Reception year, the
child's year group now and the entry chosen; below it the school's span runs as one ruled line of Septembers, with
every entry point the school offers on it (3+, 4+, 7+, 11+, 13+, 16+: the ones it lists). Tapping an entry point shows
its deadlines for that child, past ones struck through, and "Add these dates to your calendar" downloads one .ics of
the dates still to come and the first term. On a phone the line becomes a vertical list.

## Rules
- England and Wales only: the year runs 1 September to 31 August. Scotland and Northern Ireland are refused by config.
- Deadlines are the school's own, as a day and month counted from the September of entry; the kit never guesses one.
- The date of birth stays in the browser: nothing is sent or stored.
