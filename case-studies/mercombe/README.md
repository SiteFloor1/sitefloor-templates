# Case study source: mercombe

- `mercombe/index.html`: the independent school case study (the honours board: every old school has one in its
  hall, dark oak with a gilt rule and a line of gold leaf for each year. The page opens on a real dark wood board
  photograph with a double gilt frame, Mercombe lettered in flat gold leaf above "A website for a school founded in 1611", and
  six gilded lines answered today with the demo's own rules, ported line for line in one marked block (`board rules`):
  `src/demo/dates.js`'s roll (each term and open day on its own, by whole years, pulled back to its weekday) and the
  school kit's `weekLine`, `nextOpenMorning`, `groupOn`, `timeline` and `nextEntry` on the demo's data, copied whole;
  `tests/unit/case-mercombe.test.js` checks the block against them every day to 2033: this week of term, the next open morning, the year a child joins and the deadline
  before it (from a month and year of birth, chosen under the board), the day fees for Years 9 to 11 with VAT, and the
  first coach from Frome. Changing the birth date regilds the two lines it moves with one glint of fresh leaf (none under
  reduced motion). Then Mercombe's first screen on a laptop; the plans as the school year's three terms on a ruler
  from September to July with today marked (Michaelmas, when families look round: Starter; Lent, when forms go in:
  Plus; Summer, before they start: Signature), each with three parent's questions and the phone screens that answer
  them (each row a labelled, focusable region), then Bespoke in one line; four rules the site keeps, numbered I to IV; what a phone downloads as a ruled ledger; the close back on the
  oak, "Bring us your prospectus." in gold. Mercombe's stone, ink and school blue; gold leaf on the oak only. Vollkorn
  (the demo's own) in 400, italic and 600, self-hosted with the look's size-matched stand-ins). Media (the board at
  two sizes, nine phone stills at 780×1688, the home page on a laptop at 1920×1200, the fonts) live in `media/`.
  Phone stills: 390×844 at 2x in Chrome, en-GB, London time, Tuesday 1 December 2026 10:05, without the demo ribbon,
  each at its own plan. Photograph (Unsplash, free licence): dark brown wood grain, The Cleveland Museum of Art,
  https://unsplash.com/photos/dark-brown-wood-grain-texture-AD8nr59mr5c (cropped; one darker, cooler grade).
