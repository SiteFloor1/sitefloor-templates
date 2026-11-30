// @ts-check
/** Request a quote, the page: wires the form (quote-form.js). Without JavaScript the email and direct line still show. */
import { wireQuote } from "./quote-form.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const form = /** @type {HTMLFormElement|null} */ (root.querySelector("[data-qf]"));
  const cfg = /** @type {any} */ (ctx.data).corp;
  if (!form || !cfg?.quote || !wireQuote(form, cfg)) throw new Error("quote form or its routing missing");
}
