# corp-visit-pass (Plus)

The audit or site-visit pass: the address, where visitors and goods-in arrive and where to park (the firm's words),
who hosts the visit, the site's rules for visitors, directions, and "Add it to my calendar": the chosen day (today or
later) as an all-day `.ics` event at the address, with the rules and host in it. Made in the browser; nothing is sent.

```json
"visiting": { "title": "Visiting us", "contact": "quality",
  "arrive": [{ "label": "Visitors", "text": "Main reception, Unit 4" }, { "label": "Goods-in", "text": "…" }, { "label": "Parking", "text": "…" }],
  "rules": ["Safety boots and glasses on the shop floor (we lend glasses)", "…"] }
```
Needs `corp-contacts` (the host is a person in `contacts.people`).
