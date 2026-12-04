# Where's my pair?

| | |
|---|---|
| Feature id | `crep-status` (CREP-3) |
| Plan | plus (a page: `status`) |
| Config | `status`: `source` (`sheet`; `simulated` on a demo), `csvUrl`, `staleAfterHours`, `stages` `[{ id, name }]` in order, `example?` (demo only); `statusPage` `{ title, intro? }` |
| Files | `crep-status.njk`, `.css`, `.js`, `sheet-provider.js` (demo: `src/demo/crep-status-provider.js`) |

## The shop's sheet
One row per order, published as CSV: `order, pair, work, stage, note, ready, updated_at`. `stage` is one of the ids in
`status.stages`; `pair` is a short description (never the customer's name); `updated_at` is when the row was last touched.

## Rules
- Fails closed: an unknown number, a row not updated within `staleAfterHours`, a stage the site doesn't know or a sheet
  that can't be read shows one plain sentence and no stage. Never a guess.
- An order on more than one row shows its latest row. A time ahead of now is treated as unreadable.
- The stages are shown as words, the current one marked; no progress bar.
