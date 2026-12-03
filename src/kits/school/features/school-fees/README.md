# Fees as published (SCH-2)

| | |
|---|---|
| Feature id | `school-fees` |
| Plan | starter and above |
| Config | `sections.fees.title`; `fees`: `columns` (e.g. Day, Weekly boarding, Full boarding), `rows` `[{ label, fees: ["£9,720", ""…] }]`, `includesVat: true`, `vatNote`, `checked`, `extras?`, `bursaries?: { text, url }`, `photo?` |
| Files | `school-fees.njk` (home section), `.css` |

## What it does
The school's fee table per term, exactly as it publishes it, VAT included and said so in the school's own note, with
the date the figures were checked. Extras (lunch, music lessons, the coach, exam entries) as the school words them.
Bursaries and scholarships only in the school's words, with a link to its own policy.

## Rules
- Since 1 January 2025 VAT at 20% applies to independent school fees; nursery classes of children under compulsory
  school age stay exempt. Copy the school's own VAT-inclusive figures: the kit never works VAT out. `includesVat`
  must be `true`. Checked against gov.uk (VAT Notice 701/30) on 28 November 2026.
- Never invent or summarise bursary or scholarship terms.
