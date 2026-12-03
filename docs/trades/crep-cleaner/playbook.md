# Crep cleaners: playbook

What to build for this trade (kit `crep`, to come). The ground rules and the steps for a new kit: [`docs/TRADE-PLAYBOOK.md`](../../TRADE-PLAYBOOK.md).
Vision rows (references, CREP-1 to 7, pages): [`docs/VISION.md`](../../VISION.md). Questions: [`questions.md`](questions.md).

## Sneaker cleaning and restoration (new `crep` kit, demo Dunnick) — design stage, nothing built
- Customer: young, UK, arrives from TikTok or Instagram on a phone with one pair in mind. The site's job: price that
  pair by material, say when it comes back, take the order on WhatsApp (drop-off or post) and show where it is after.
- Cleaning and restoration only: never a sneaker shop, no brand logos, stripes or model names anywhere, in photos,
  renders or copy. Premium but practical and street, never luxury-hotel.
- Demo brand **Dunnick** (fictional; 3 Dec 2026: no company of that name on the Companies House register, no UK shoe
  or trainer cleaner found under it). Design rounds: `sitefloor-internal` branch `design/crep-cleaner`.
- **The shoe.** One rendered shoe carries the trade (Blender, Cycles; never photographed, never drawn): a chunky white
  leather low-top on a thick white cupsole, generic on purpose. No logo or side mark, no wording on the midsole, no
  brand's toe-box perforation pattern, heel tab or lace tag. Leather, rubber and suede materials with wear. It appears
  dirty, mid-clean and clean. Everything else pictured is real photography (free licensed stock, credited, one grade:
  soles, suede and mesh close-ups, laces, brushes, the cleaning itself, logos cropped out or the shot not used).
- **Starter:** `crep-prices` (CREP-1: by service and material, turnaround on each), `crep-handover` (CREP-2: drop-off
  hours and the send-by-post steps, order on WhatsApp). Easy extra for Starter: "Need them by…" (pick a day; the
  services that fit the shop's turnaround stay, the rest say "ask us").
- **Plus:** `crep-status` (CREP-3: order number against the shop's Sheet; fails closed), `crep-save` (CREP-4: "Can you
  save these?" WhatsApp that asks for side, sole and damage photos), `crep-aftercare` (CREP-5: by material). Pages:
  Home, Services and prices, Send by post, Order status, Restorations.
- **Signature:** `crep-builder` (CREP-6, the showpiece: shoe type, material and services give price, turnaround and a
  WhatsApp order; the rendered shoe changes with the material and the sole goes yellow to white; real photos for the
  materials the render doesn't cover), `crep-slip` (CREP-7: a printable packing slip for posted orders, made in the
  browser, nothing stored); the hero film (a slow macro of the clean on the rendered shoe: foam into scuffed leather,
  a brush across the toe, a yellowed sole turning white, ending box-fresh; no turntable); pages Aftercare, Our work,
  Visit, FAQ.
- **Client-only:** before/after pairs (the shop's own matched photos of the same pair; never on the demo, never two
  different pairs shown as one).
- **Alternative showpieces (alongside or instead):**
  - *This week's pairs*: the shop's finished pairs from Instagram (Behold), sorted by material, each with the services
    it had and what that costs today. Cheap to run, always current; depends on the shop posting.
  - *The bench*: the shop's own macro clips, one per service (foam, brush, sole, suede eraser), each six seconds,
    playing only when tapped. Client's own film, so client-only on a demo beyond the render.
  - *Mine's worse than that*: three rendered states of the same shoe (light wear, heavy, wrecked) the visitor matches
    theirs to; the price list re-orders to what that state usually needs, with "send photos" for wrecked.
  - *Label printer*: the packing slip grows into a full kit, a QR on the slip opening order status when it arrives.
  - *Rota*: a wear-and-clean reminder (.ics) for people with a few pairs: protection top-up dates from the shop's own
    interval.
- **How the design differs:** see the round on `design/crep-cleaner` (difference table against every demo, Varnell and
  Fendle first). Not Varnell: no dark bay, no strip light, no 3D model to turn. Not Fendle: no white-and-loud market
  ticket system, no countdown.
