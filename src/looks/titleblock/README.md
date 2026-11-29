# Look: Title block (`titleblock`, kit `corp`)

An engineering drawing for B2B firms. The whole site sits inside a drawing border with zone letters A to F along its
top edge. The first screen is the drawing's view: the firm's photograph of its own part with up to three leader labels,
beside the title block (headline, fact cells, live lead-time cells, the site's time, the quote cell). Sections are
further views: ruled tables, bordered cells, four industry views. The footer is the sheet's own title block with the
company's legal details. Phone: the quote cell sticks to the foot beside a Call cell.

- **Ground and colour:** drawing film #F3F4F1, ink #1A1D21, muted #5C6167; one accent, haematite #8A2E1C, used only for
  the quote cell and "old" figures. A client's accent can be swapped (look.json → brand.accent.suggested).
- **Type:** B612 alone (400 cells and body, 700 headings), size-matched fallback in `fonts.css`.
- **Photographs:** one cast-free grade across the site; labels and dimensions on a photograph only from the client's own
  part (`src/kits/corp/README.md`).
- **Motion:** none beyond focus. No dots, lamps or pulsing: live states are in words.
- **Overrides:** `features/questions.njk` (no WhatsApp in a B2B FAQ) and `features/visit.njk` (cells, no map, no dot).
