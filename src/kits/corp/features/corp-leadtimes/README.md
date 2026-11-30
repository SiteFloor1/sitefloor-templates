# corp-leadtimes (Plus)

Live cells inside the title block: prototype and production lead times and the next free machine time (up to four
cells). Each figure comes from the firm's own Google Sheet, published as CSV with the columns `key`, `value`, `updated`
(one row per cell, `updated` as `2026-11-28 07:30` in the firm's time zone or ISO with an offset).

```json
"leadTimes": { "source": "sheet", "csvUrl": "https://docs.google.com/spreadsheets/d/e/…/pub?output=csv", "staleAfterDays": 7,
  "cells": [{ "key": "prototype", "label": "Prototypes" }, { "key": "production", "label": "Production" }, { "key": "next-free", "label": "Next free machine time" }] }
```

- Shows "Updated today" or "Updated 26 Nov". Older than `staleAfterDays` (7 if left out) the figure is struck through
  and the cell reads "Old: updated 19 Nov, ask us for today's". No value, no readable time, a time in the future or a
  sheet that won't load: "Ask us". Never shown as current when it isn't.
- Demos use `"source": "simulated"` with a `sample` per cell (`{ value, daysAgo }`), refused on clients.
- No dots, lamps or pulsing: the state is in the words.
