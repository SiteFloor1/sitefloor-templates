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
- **Pictures.** Real film and real photographs only (free stock, credited, one grade, until the client's own): the
  hero is film of a clean; the builder shows a real photo per material. No renders, never a drawn shoe. Logos cropped
  out or the shot not used. Round 1's rendered shoe was rejected (3 Dec 2026) and is dropped.
- **Client's own clips.** Crep cleaners all film their work vertically for TikTok, so the kit takes the client's 9:16
  videos: the hero is one of them, and Our work is a wall of them. The demo stands in with free stock of trainers.
- **The demo leads on restoration** (repaints, suede re-dye, sole touch-ups: the work that costs most), because the
  only sharp, logo-free free film is of a trainer being repainted. Cleaning services sit in the builder and prices.
- **Feeling.** Smooth and swift: calm, one thing at a time, slow purposeful motion, very few words. No highlight boxes,
  arrows, badges or heavy condensed headline over the picture.
- **Starter:** `crep-prices` (CREP-1: by service and material, turnaround on each), `crep-handover` (CREP-2: drop-off
  hours and the send-by-post steps, order on WhatsApp). Easy extra for Starter: "Need them by…" (pick a day; the
  services that fit the shop's turnaround stay, the rest say "ask us").
- **Plus:** `crep-status` (CREP-3: order number against the shop's Sheet; fails closed), `crep-save` (CREP-4: "Can you
  save these?" WhatsApp that asks for side, sole and damage photos), `crep-aftercare` (CREP-5: by material). Pages:
  Home, Services and prices, Send by post, Order status, Restorations.
- **Signature:** `crep-builder` (CREP-6, the showpiece: shoe type, material and services give price, turnaround and a
  WhatsApp order; a real photo per material), `crep-slip` (CREP-7: a printable packing slip for posted orders, made in the
  browser, nothing stored); the hero film (real footage of a clean: a brush stroke bringing back white leather,
  foam worked into the toe, a yellowed sole going white); pages Aftercare, Our work,
  Visit, FAQ.
- **Client-only:** before/after pairs (the shop's own matched photos of the same pair; never on the demo, never two
  different pairs shown as one).
- **Alternative showpieces (alongside or instead):**
  - *This week's pairs*: the shop's finished pairs from Instagram (Behold), sorted by material, each with the services
    it had and what that costs today. Cheap to run, always current; depends on the shop posting.
  - *The bench*: the shop's own macro clips, one per service (foam, brush, sole, suede eraser), each six seconds,
    playing only when tapped. Client's own film.
  - *Mine's worse than that*: three real photos (light wear, heavy, wrecked; the client's own) the visitor matches
    theirs to; the price list re-orders to what that state usually needs, with "send photos" for wrecked.
  - *Label printer*: the packing slip grows into a full kit, a QR on the slip opening order status when it arrives.
  - *Rota*: a wear-and-clean reminder (.ics) for people with a few pairs: protection top-up dates from the shop's own
    interval.
- **How the design differs:** see the round on `design/crep-cleaner` (difference table against every demo, Varnell and
  Fendle first). Not Varnell: no dark bay, no strip light, no 3D model to turn. Not Fendle: no white-and-loud market
  ticket system, no countdown.
