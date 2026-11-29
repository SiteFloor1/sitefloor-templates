# The inspection report linked (SCH-8)

| | |
|---|---|
| Feature id | `school-inspection` |
| Plan | signature |
| Config | `inspection`: `body` (`"ISI"` or `"Ofsted"`), `url` (the report on isi.net or reports.ofsted.gov.uk), `published`, `checked` |
| Files | `school-inspection.njk` (a line under the fees), `.css` |

## Rules
- Link the real report. Never quote selectively, never paraphrase an outcome, never show it as a badge or a grade.
  There is nowhere in the config to put a grade or a quote, on purpose.
- The address must be on the inspectorate's own site (config checks).
