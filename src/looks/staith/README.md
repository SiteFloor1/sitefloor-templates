# Look: Staith (barber kit)

A walk-in barber by the station, seen from its door. On a wide screen the still (`hero.photo`) and, on Signature, the
film over it (`barber-film`) run full height on the right, cut 3:4 so they are never upscaled (the column is never
wider than three quarters of the screen's height). On the left, on red brick: the shop's line (`hero.title`,
`hero.intro`), the open status, the queue as one calm sentence ("2 waiting, about 15 minutes." and "Updated 4 min
ago.", from the walk-in queue's `[data-q-hero-line]` / `[data-q-hero-upd]`), Directions from the station and the board
(the first price group). On a phone the film comes first; the bar at the foot waits until the hero's Directions has
scrolled away (`[data-bar-after]`, core.js).

Then how the queue works beside the shop floor (the photo band's photograph, drawn inside the queue section; the band
itself draws nothing while the queue is on), the board in full, will-I-make-it, memberships as ruled columns, the
loyalty card, vouchers, the gallery, reviews as rows, questions, and the walk from the station beside the hours.

- Ground Leeds red brick `#6B2A1E`, deep brick `#56211A` for bands and the footer, chalk `#F7F3EE` text; accent
  barber-jar blue `#A9D4EC` for actions only.
- Type: Bowlby One (wide, heavy: the name and headings), Rubik 400/500/600 (everything else); size-matched fallbacks.
- Photography and film: one grade (street tungsten: deep blacks, warm).
- Motion: the film (fades in after load, Pause button, never with reduce motion or data saver); the phone bar slides up.
- References: a busy UK walk-in window (a Beverley barber's cash price list; Timpson's walk-in-only barbershops): the
  board readable from the pavement and the wait as plain information; Schorem's queue outside (the queue is part of the
  shop, so it gets one honest line, kept up to date).
