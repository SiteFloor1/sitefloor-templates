# barber-film (barber kit, Signature)

The shop on film: a short silent loop of the shop's own footage (a fade being taken up the neck, the chair, the
floor) laid over the hero's still. The still (the loop's first frame) shows at once; the loop loads after the page,
fades in, pauses while the tab is hidden and for the Pause button, and never plays with "reduce motion" or data saver.
Starter and Plus keep the still.

## site.json
```json
"barberFilm": { "src": "img/film.mp4", "width": 1080, "height": 1440, "alt": "Clippers taking a fade up the neck" }
```
H.264 MP4, silent, 6 to 10 seconds, ideally under 2 MB; cut to the shape the look shows (the Staith hero is 3:4) so
nothing is upscaled. The look draws the still from `hero.photo`. Checked by `src/kits/barber/config.js`.

## Markup
The root is absolutely positioned; the look places it over its still and gives it a box. Logic is this folder's
`barber-film.js` only.
