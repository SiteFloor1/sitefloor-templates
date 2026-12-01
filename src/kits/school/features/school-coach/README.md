# The school coach

| | |
|---|---|
| Feature id | `school-coach` |
| Plan | signature |
| Config | `coaches`: `checked`, `home` (HH:MM), `message` (the seat request), `intro?`, `routes` `[{ town, stops: [{ name, time }], arrive, fare? }]`; `sections.coach.title?` |
| Files | `school-coach.njk`, `.css`, `.js` |

## What it does
Country schools sell on transport. The parent taps their town and sees that route's pick-up times, the arrival at
school, the termly fare and the time the coaches are home; "Ask us" sends the seat request. No map and no route line:
a plain list of times, as on a coach company's timetable.

## Rules
- Routes, times and fares are the school's own, with the date they were checked shown on a client site.
- Times must run in order and arrive after the last stop (config checks).
