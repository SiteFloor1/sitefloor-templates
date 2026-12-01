// @ts-check
/** Offices with local time: each site's clock, from the browser's own time-zone data, redrawn each minute. */
import { clock } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const els = /** @type {HTMLElement[]} */ ([...root.querySelectorAll("[data-co-tz]")]);
  if (!els.length) throw new Error("offices markup missing");
  const draw = () => { for (const el of els) { try { el.textContent = clock(el.dataset.coTz ?? "", Date.now()); } catch { el.hidden = true; } } };
  draw();
  ctx.everyMinute(draw);
}
