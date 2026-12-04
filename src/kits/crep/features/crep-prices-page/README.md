# Services and prices (page)

| | |
|---|---|
| Feature id | `crep-prices-page` |
| Plan | plus (a page: `prices`) |
| Config | `pricesPage` `{ title, intro? }`; each `crep.services[].note` |
| Files | `crep-prices-page.njk`, `.css` |

## What it does
The whole price table on its own page, then what each service is in the shop's own sentence, and the way to order.

## Rules
- Needs `crep-prices`. A service without a `note` is left out of the list, never given invented words.
