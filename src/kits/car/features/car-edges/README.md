# car-edges: where the film stops

Plus. For each panel the studio covers with clear film: how its edge is finished, in the studio's own words, and the
part price for one size of car, read from the studio's jobs (the panel's `job` in `protection.panels`). No script.

```json
"sections": { "edges": { "kicker": "Paint protection film", "title": "Where the film stops", "intro": "…" } },
"edges": {
  "vehicle": "saloon",
  "panels": [ { "panel": "bonnet", "note": "Over the front edge and under the lip." } ]
}
```

`vehicle` is one of `vehicles`; each `panel` is an id from `protection.panels` (each at most once). Notes are the
studio's own description of its work: never invent a claim for a client.
