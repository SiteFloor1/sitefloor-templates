# Crep kit (`crep`)

For UK sneaker cleaners and restorers ("crep cleaners"): shops that clean, re-dye, repaint and protect trainers at a
counter or by post. Never a sneaker shop. Look: `bench`. Demo: Dunnick (`sites/demos/crep-cleaner`).

## Rules for every client site (non-negotiable)
1. **No brand logos, stripes or model names**, in film, photographs or copy. Crop the frame or use another clip.
   The shop cleans shoes; it doesn't sell them.
2. **The shop's own film and clips.** The hero takes one wide cut and one upright 9:16 cut (as filmed for TikTok);
   Our work takes upright clips as they are. Never a drawn or rendered shoe.
3. **Before and after only from the shop's own matched photographs of one pair.** Never two different pairs shown
   as a pair. Demos don't show any.
4. **Prices, days, postage and steps are the shop's own.** "Back by" is counted in the shop's open days from its
   hours; "from" is said wherever a price is a starting price. The page never says a pair can be saved.
5. **Order status fails closed.** An unknown number, a stale row or an unreadable sheet shows one sentence and no
   stage. The sheet holds no customer names.
6. **Nothing from the Dunnick demo on a client's site.** `config.js` refuses its name.

## Features
| Id | Code | Plan | What it is |
|---|---|---|---|
| `crep-film` | | starter | the film and the line: a service, its price, the day it comes back |
| `crep-prices` | CREP-1 | starter | prices by service and material, with the open days each takes (on the home page only where there is no builder) |
| `crep-handover` | CREP-2 | starter | one line on the home page; drop-off on Plan your visit; posting steps there too where there is no Send by post page |
| `crep-prices-page` | | plus | the price table with what each service is |
| `crep-post` | CREP-2 | plus | Send by post: steps, address, return postage |
| `crep-status` | CREP-3 | plus | Where's my pair? from the shop's Google Sheet |
| `crep-save` | CREP-4 | plus | Can you save these? the photographs to send, on WhatsApp |
| `crep-restorations` | | plus | each restoration in the shop's words, priced from the list; what it won't do |
| `crep-aftercare` | CREP-5 | plus | aftercare by material |
| `crep-work` | | plus | Our work: upright clips, played on tap |
| `crep-builder` | CREP-6 | signature | the clean builder: material and work in; price, day and WhatsApp order out |
| `crep-slip` | CREP-7 | signature | the printable packing slip |
| `crep-faq` | | signature | every question on one page |

Shared features this kit uses: `visit`, `plan-visit`, `questions`. It refuses `gallery`, `work`, `photo-band`, `team`,
`page-links`, `vouchers`, `seasonal`, `reviews` and `custom-pages`: the look has no drawing for them yet.

## The home page
The film and the line, the builder, Our work (large, edge to edge) and one hand-over line. Nothing else is stacked
there: prices, questions, posting and the hours each have their own page.

## Settings
`hero.title` is the page's main heading for screen readers and search engines (the visible first line is the line under
the film); `hero.intro` is required by the shared checks and not shown by this look. Each feature's README lists its
own settings; `config.js` checks them and refuses a misspelt one.

## The orders sheet (Plus)
One row per order, published to the web as CSV: `order, pair, work, stage, note, ready, updated_at`. `stage` is one of
the ids in `status.stages`. Touch `updated_at` whenever a row changes; a row older than `status.staleAfterHours` stops
showing.
