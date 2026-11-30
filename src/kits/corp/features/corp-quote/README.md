# corp-quote (Plus)

The quote page: pick the service and answer its questions (one to six, the firm's own), add a name and how to reply,
and the email opens addressed to the person who quotes (`quote.to`, a subject in `contacts.subjects`, routed with
`src/core/lib/route.js`). The address and direct line are on the page too. The buyer attaches drawings in their own
mail app; nothing is uploaded or stored.

```json
"quote": { "title": "Request a quote", "intro": "…", "to": "quotes",
  "services": [{ "id": "milling", "name": "Five-axis milling", "asks": ["Drawing format and revision", "Material", "Quantity", "Needed by"] }] }
```
Needs `corp-contacts`. The title block's quote cell opens this page; with `corp-quote-block` it opens the same fields in
the block itself.
