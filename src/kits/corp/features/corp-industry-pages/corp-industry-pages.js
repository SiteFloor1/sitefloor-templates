// @ts-check
/**
 * An industry page's certified standards: hides any whose certificate has expired since the page was built (client
 * sites don't rebuild daily), and the Certified cell itself when none is left. Same rule as corp-certificates.
 */
import { certCurrent } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const cell = /** @type {HTMLElement|null} */ (root.querySelector("[data-ip-held]"));
  if (!cell) return;
  const today = ctx.now().date;
  for (const li of /** @type {HTMLElement[]} */ ([...cell.querySelectorAll("[data-expires]")])) if (!certCurrent({ expires: li.dataset.expires ?? "" }, today)) li.remove();
  cell.hidden = !cell.querySelector("[data-expires]");
}
