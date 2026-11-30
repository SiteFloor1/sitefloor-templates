# corp-sustainability (Signature)

Environmental claims under the CMA Green Claims Code (truthful, clear, nothing material left out, fair comparisons, the
full life cycle, substantiated): each claim is specific, linked to its evidence and dated. A broad or absolute claim
("carbon neutral", "climate-neutral", "net zero", "zero carbon", "carbon negative", "zero waste", "eco friendly",
"green", "sustainab…" and more, `ABSOLUTE_GREEN` in `lib/corp.js`; hyphens and spaces are treated alike) is refused
by the build unless it names who verified it, how and when. B2B claims are also covered by the Business Protection from
Misleading Marketing Regulations 2008. The demo's claims are samples (`"sample": true`), refused on a client, and
demo sample wording ("(sample)", "sample figure", "on this demo") is refused anywhere in a client's settings.

```json
"sustainability": { "title": "…", "claims": [{ "claim": "Swarf from every job is sorted and sent for recycling by alloy.", "evidence": { "title": "…", "url": "https://…" }, "date": "2026-10-01" }] }
```
