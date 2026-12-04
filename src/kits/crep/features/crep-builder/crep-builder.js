// @ts-check
/**
 * The clean builder. Tapping a photograph chooses the upper; tapping a row adds or removes that work. Each row shows
 * its price on that upper (or says the shop doesn't do it there and can't be tapped); the sentence gives the total and
 * the day from the shop's hours; the button carries the whole order to WhatsApp. The last choice is kept for the visit
 * so the packing slip can print it. Nothing is sent anywhere until the visitor sends it.
 */
import { priceFor, priceWords, quote, quoteWords, orderMessage } from "../../lib/crep.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const data = /** @type {any} */ (ctx.data).crep;
  const mats = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll("[data-cr-mat]")]);
  const rows = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll("[data-cr-svc]")]);
  const sum = root.querySelector("[data-cr-sum]"), send = /** @type {HTMLAnchorElement|null} */ (root.querySelector("[data-cr-send]"));
  if (!data || !mats.length || !rows.length || !sum || !send) throw new Error("builder markup or data missing");
  let material = mats.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.crMat ?? data.materials[0].id;
  const picked = new Set(rows.filter((r) => r.getAttribute("aria-pressed") === "true").map((r) => r.dataset.crSvc));

  const draw = () => {
    const m = data.materials.find((/** @type {any} */ x) => x.id === material);
    mats.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.crMat === material)));
    for (const r of rows) {
      const s = data.services.find((/** @type {any} */ x) => x.id === r.dataset.crSvc), p = priceFor(s, material), out = r.querySelector("[data-cr-price]");
      r.disabled = p === null;
      if (p === null) picked.delete(s.id);
      r.setAttribute("aria-pressed", String(picked.has(s.id)));
      if (out) out.textContent = p === null ? `not on ${m.name.toLowerCase()}` : priceWords(p, s.from);
    }
    const q = quote(data.services, material, /** @type {string[]} */ ([...picked]));
    const n = ctx.now();
    sum.textContent = quoteWords(m, q, n.date, ctx.data.hours, n.minutes);
    const msg = q.items.length ? orderMessage(data.order.opener, m, q, data.order.dropOff) : data.order.opener;
    send.href = ctx.waHref(msg);
    send.dataset.waText = msg;
    try { sessionStorage.setItem("crep-order", JSON.stringify({ upper: m.name, work: q.items.map((i) => i.name), total: q.items.length ? priceWords(q.total, q.from) : "" })); } catch { /* private mode: the slip starts empty */ }
  };
  mats.forEach((b) => b.addEventListener("click", () => { material = b.dataset.crMat ?? material; draw(); }));
  rows.forEach((r) => r.addEventListener("click", () => { const id = r.dataset.crSvc ?? ""; if (picked.has(id)) picked.delete(id); else picked.add(id); draw(); }));
  draw();
}
