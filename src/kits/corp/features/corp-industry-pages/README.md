# corp-industry-pages (Signature)

A page per industry (`<industry id>.html`, the pages count as one): the sector's photograph with its own title block
(what the firm makes for it, materials, quantities, the standards it holds for that sector), the quote cell, the firm's
words about the sector, a related case study (with `corp-cases`) and links to the other sectors. The home page's
industry views link here.

```json
"industries": { "items": [{ "id": "aerospace", "name": "Aerospace", "line": "…", "photo": { … },
  "page": { "intro": "…", "makes": ["Brackets", "Housings"], "materials": "7075, 6082, Ti-6Al-4V", "quantities": "1 to 500",
    "standards": ["AS9100D"], "caseId": "manifold" } }] }
```
- A standard is refused unless it's one of the firm's certificates (`certificates.items[].standard`), and on the page it
  shows only while that certificate is current (expired ones drop off at build).
- An industry id can't be one of the kit's page names (`quote`, `careers`…).
