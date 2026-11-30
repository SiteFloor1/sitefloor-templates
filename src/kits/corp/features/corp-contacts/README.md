# corp-contacts (Starter)

Routed enquiry: the subjects a buyer might write about, each led by a named person (role, email, direct line). Choosing
a subject shows its person; the email link opens addressed to them with the subject filled in. Routing uses the shared
`leadFor` (`src/core/lib/route.js`). No anonymous form.

```json
"contacts": { "title": "Who to talk to",
  "people": [{ "id": "estimating", "name": "…", "role": "Estimator", "email": "…", "phone": "+44 …" }],
  "subjects": [{ "id": "quotes", "name": "A quote", "lead": "estimating" }] }
```
