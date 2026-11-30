# Look: By hand (`car-studio`)

A fitting bay seen up close, for tint, wrap and paint protection film studios. Demo: Keddon, Birmingham
(`sites/demos/car-studio`). Used by the car kit.

| | By hand |
|---|---|
| Colours | cool paper `#F4F4F1`, ink `#111215`, one bilberry accent `#33367C` (WhatsApp, the emblem's peeled corner) |
| Fonts | Anybody only, self-hosted, variable: 58% width and weight 800 for the name and headings, normal width for text |
| Hero | one large real photograph of film going on by hand, edge to edge; the headline on a paper label cut into its lower edge; four "from" prices from the studio's own jobs and WhatsApp beside it. On a phone the headline comes first and the photo is cropped to the hands |
| Header | the name beside a square with one corner peeled back; the pages as plain words in the middle; WhatsApp on the right |
| Section openings | the name very condensed and large, its one line beside it at normal width; no small label above |
| The work | `photoBand.work` (two or three photos): each trade's work at a different size, its name, one line and a from price |
| Footer | the name very large, then where, the hours and the pages in a row, the photo credits |
| Phone bar | one accent bar, "Ask for a price on WhatsApp", with "Call" as a quiet word |
| Edges and motion | square, no shadows, nothing tied to the scroll; no tracked capitals anywhere |

Site settings it reads beyond the shared ones: `hero.photo` (`src`, `srcMobile?`, `width`, `height`, `alt`, `focus?`,
`caption?`), `hero.prices` (`[{ job, label? }]`), `hero.credit`, `photoBand.work` (`[{ src, width, height, alt, title,
job?, caption }]`). Without `hero.photo` the hero is the headline and prices alone.

The hero title's `|` is a line break; this look fits 11 characters per line on a phone.
Files: `look.json`, `look.css`, `fonts.css`, `hero.njk`, `header.njk`, `footer.njk`, `mobile-bar.njk`,
`section-head.njk`, `features/photo-band.njk`, `favicon.svg`.
