// @ts-check
/** The title block's site cell: the town and the time there now ("Redditch · 07:42 here now"), kept current. */
import { clock } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const el = /** @type {HTMLElement|null} */ (root.querySelector("[data-tb-site]"));
  if (!el) return;
  const town = el.textContent?.trim() ?? "";
  const draw = () => { try { el.textContent = `${town} · ${clock(el.dataset.tz ?? "Europe/London", Date.now())} here now`; } catch { el.textContent = town; } };
  draw();
  ctx.everyMinute(draw);
}
