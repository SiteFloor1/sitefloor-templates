# corp-titleblock (Starter)

The home page's first screen: the firm's photograph of its work in the drawing's view, up to three leader labels, and
the title block beside it (headline, up to eight fact cells, the site and its time now, the quote cell).

```json
"titleblock": {
  "title": "Parts to ±0.005 mm.",
  "photo": { "src": "img/hero.webp", "width": 2000, "height": 1125, "alt": "…", "focus": "55% 50%" },
  "ownPart": true,
  "labels": [{ "text": "6082-T6, anodised", "x": 8, "y": 12 }],
  "cells": [{ "label": "Materials", "value": "Aluminium, steel, stainless, titanium, PEEK" }]
}
```

- **Labels and dimensions come from the client's own part.** Each label is copied from that part's drawing and the
  photograph is of that part; on a client, labels are refused unless `ownPart` is `true` (`src/kits/corp/README.md`).
- The quote cell opens the block's fields with `corp-quote-block` (Signature), the quote page with `corp-quote` (Plus),
  or an email to `contact.email` (Starter).
- The site cell shows the town and its time now (`hours.timezone`), redrawn each minute; without JavaScript, the town.
