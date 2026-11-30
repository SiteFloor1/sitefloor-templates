// @ts-check
/** Certificates: removes any that have expired since the page was built (shown up to and including the expiry day). */
import { certCurrent } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const today = ctx.now().date;
  const rows = /** @type {HTMLElement[]} */ ([...root.querySelectorAll("[data-expires]")]);
  for (const r of rows) if (!certCurrent({ expires: r.dataset.expires ?? "" }, today)) r.remove();
  const none = /** @type {HTMLElement|null} */ (root.querySelector("[data-ce-none]"));
  if (none) none.hidden = root.querySelectorAll("[data-expires]").length > 0;
}
