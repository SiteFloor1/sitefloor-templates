// @ts-check
/**
 * The title block as the quote request: "Request a quote" hides the block's fact cells and shows the quote fields in
 * their place (focus moves to the first field); "Back to the facts" returns. On a demo shown at a lower plan, the cell
 * keeps going to the quote page.
 */
import { wireQuote } from "../corp-quote/quote-form.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const form = /** @type {HTMLFormElement} */ (root);
  const block = form.closest("[data-tb-block]");
  const cells = /** @type {HTMLElement|null} */ (block?.querySelector("[data-tb-cells]") ?? null);
  const open = /** @type {HTMLAnchorElement|null} */ (block?.querySelector("[data-qb-open]") ?? null);
  const back = /** @type {HTMLButtonElement|null} */ (form.querySelector("[data-qb-back]"));
  const cfg = /** @type {any} */ (ctx.data).corp;
  if (!block || !cells || !open || !back || !cfg?.quote || !wireQuote(form, cfg)) throw new Error("quote block markup or routing missing");
  open.setAttribute("aria-expanded", "false");
  /** @param {boolean} on */
  const set = (on) => {
    form.hidden = !on; cells.hidden = on; open.hidden = on;
    open.setAttribute("aria-expanded", String(on));
    block.classList.toggle("is-asking", on);
    if (on) /** @type {HTMLElement|null} */ (form.querySelector("select, input"))?.focus();
    else open.focus();
  };
  open.addEventListener("click", (e) => {
    if (form.classList.contains("tier-off")) return; // a demo shown at Plus: the quote page
    e.preventDefault();
    set(true);
  });
  back.addEventListener("click", () => set(false));
}
