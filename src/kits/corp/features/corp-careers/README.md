# corp-careers (Plus)

The firm's vacancies, read in the browser from its own Google Sheet (published as CSV with the columns `id`, `title`,
`type`, `place`, `closes`, `line`, `salary`). A vacancy shows up to and including its closing day (`closes`,
YYYY-MM-DD, or DD/MM/YYYY as a UK-locale sheet publishes it) and then leaves the page by itself. `salary` may be blank: then no salary is shown, and none is ever
estimated. "Apply by email" opens a message to `careers.apply`. With nothing open the page says no vacancies are open and
how to ask about future roles; until the sheet answers, or if it can't be read, it says "Ask us about current
vacancies". The section is at least a screen tall, so nothing on screen moves when the jobs arrive.

```json
"careers": { "title": "Careers", "source": "sheet", "csvUrl": "https://docs.google.com/spreadsheets/d/e/…/pub?output=csv", "apply": "jobs@…" }
```
Demos use `"source": "sample"` with `items` (each `closesInDays` from the day it is opened); refused on clients.
