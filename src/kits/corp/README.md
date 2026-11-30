# Corporate B2B kit (`corp`)

For regional UK B2B firms: precision engineering and manufacturing, IT managed services, logistics, consultancy.
Plan, features per tier and honesty rules: `docs/trades/corporate/playbook.md`. Buyer questions:
`docs/trades/corporate/questions.md`. Look: Title block (`src/looks/titleblock`); demo: Keswold (`sites/demos/keswold`); client fixture:
`tests/fixtures/sites/test-corp-client`.

## Photographs of the client's work
- **Photo labels and dimensions must come from the client's own part.** The leader labels on a photograph
  (material, finish, thread, feature) and any dimension or tolerance shown on it are copied from that part's drawing,
  supplied by the client, and the photograph must be of that same part. Never label a stock or demo photograph with
  figures a client could be held to, and never reuse one part's labels on another part's photo.
- Tap-to-measure (a dimension drawn where you point) is a client-only Signature option for the same reason: it needs the
  client's own photograph and figures, so it is off the demo.

## Live title-block cells
Prototype lead time, production lead time and next free machine time each come from the firm's published Sheet (a value
and an updated time per row). Each shows "updated <date>"; a row older than 7 days, or with no updated time, shows as
old and asks the buyer to get in touch for today's figure. Never shown as current when it isn't.

## Features and plans
| Plan | Features |
|---|---|
| Starter | `corp-titleblock`, `corp-services` (key `scope`), `corp-photo` (key `floorPhoto`), `corp-contacts`, `corp-certificates`, shared `visit` and `questions`; company details in the footer (`company`, required) |
| Plus | `corp-industries`, `corp-leadtimes`, `corp-quote`, `corp-careers`, `corp-visit-pass` (with `.ics`), `corp-capability`, `corp-cases` |
| Signature | `corp-quote-block` (the showpiece), `corp-industry-pages` (a page per industry), `corp-fai`, `corp-sustainability`, `corp-press`; client-only `corp-measure` and `corp-offices` (two or more sites) |
| Bespoke | an exploded view of the client's part rendered in Blender Cycles from their CAD; offices on a globe (still render) |

The offices map (`corp-offices`, two or more sites) draws each site on a static UK outline (`lib/uk-map.js`, Natural
Earth 1:50m, public domain): no tiles, no requests.

Demo-only content (sample case studies, the sample first-article report, sample vacancies, simulated lead times, zero
company and certificate numbers) is refused on a client by `config.js`, so the build fails before it can reach one.
Routing (`leadFor`, `mailHref`) is shared: `src/core/lib/route.js`.
