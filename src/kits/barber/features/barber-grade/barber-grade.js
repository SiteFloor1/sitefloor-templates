// @ts-check
/**
 * The grade rail: the first tap picks one end of the fade, the next the other. The reading, its price and time and the
 * Book link follow (src/kits/barber/lib/grade.js). Two taps on the same grade change nothing.
 */
import { readFade, START } from "../../lib/grade.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const guide = /** @type {any} */ (ctx.data).fadeGuide;
  const buttons = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll("[data-grade]")]);
  const $ = (/** @type {string} */ s) => /** @type {HTMLElement} */ (root.querySelector(s));
  const title = $("[data-grade-title]"), ask = $("[data-grade-ask]"), facts = $("[data-grade-facts]");
  const book = /** @type {HTMLAnchorElement} */ ($("[data-grade-book]"));
  if (!guide || !buttons.length) return;
  /** @type {[number, number]} */
  let ends = [START[0], START[1]];

  const draw = () => {
    const lo = Math.min(...ends), hi = Math.max(...ends);
    for (const b of buttons) {
      const i = Number(b.dataset.grade);
      b.setAttribute("aria-pressed", String(i === lo || i === hi));
      b.classList.toggle("is-between", i > lo && i < hi);
    }
    const r = readFade(lo, hi, guide, /** @type {any} */ (ctx.data).services);
    title.textContent = r.title;
    ask.textContent = r.ask;
    facts.textContent = r.facts;
    book.textContent = r.kind === "skin" ? "Book a skin fade" : "Book a taper fade";
    book.href = ctx.bookHref(r.message);
    if (book.dataset.waText !== undefined) book.dataset.waText = r.message;
  };

  for (const b of buttons) {
    b.addEventListener("click", () => {
      const i = Number(b.dataset.grade);
      if (i === ends[1]) return;
      ends = [ends[1], i];
      draw();
    });
  }
}
