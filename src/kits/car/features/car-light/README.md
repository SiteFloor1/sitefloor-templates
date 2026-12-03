# car-light: In your light

Signature. One finished car in one of the studio's wrap colours, photographed (or rendered) in two to four kinds of
light from the same spot and camera: noon, a grey day, under street lamps. A strip of small frames picks the light;
the large picture fades to it and the caption follows. Large pictures other than the first load only when wanted.
Without script, the first light shows on its own.

```json
"sections": { "light": { "kicker": "Colour", "title": "In your light", "intro": "…", "pick": "Pick the light" } },
"light": {
  "colour": "green",
  "note": "The same car, the same spot; only the light changes.",
  "frames": [
    { "id": "noon", "label": "Noon", "note": "Full sun, open car park.", "src": "img/light-noon.webp",
      "srcSmall": "img/light-noon-900.webp", "thumb": "img/light-noon-t.webp", "width": 1600, "height": 889, "alt": "…" }
  ],
  "credits": [ { "text": "Car model by …, CC BY 4.0, adapted", "href": "…" } ]
}
```

`colour` is one of `wrap.colours`. Every frame must show the same car in the same place; never pair two different
cars or places (a client supplies their own matched set). Frames share one size: `src` at `width`, `srcSmall` 900
wide, `thumb` 360 wide. A rendered set credits its models and environments in `credits` and says it is rendered.
