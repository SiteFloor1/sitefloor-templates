// @ts-check
/**
 * Live title-block cells: asks the provider (the firm's sheet; a simulation on the demo) once, then shows each figure
 * with "Updated today" or its date. Older than staleAfterDays it is struck through and reads "Old: updated …, ask us
 * for today's"; a missing figure or time says "Ask us". Fails closed: nothing is ever shown as current when it isn't.
 */
import { leadCell } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const cfg = /** @type {any} */ (ctx.data).corp, provider = ctx.providers.corpLeadTimes;
  const cells = /** @type {HTMLElement[]} */ ([...root.ownerDocument.querySelectorAll("[data-lt]")]);
  if (!cfg?.leadTimes || !provider || !cells.length) throw new Error("lead-time cells or provider missing");
  /** @type {Promise<Record<string, { value: string, updated: number }>>} */ const load = (async () => { try { return await provider.load(ctx); } catch { return {}; } })();
  load.then((rows) => paint(rows, cells, cfg));
}

/** @param {Record<string, { value: string, updated: number }>} rows @param {HTMLElement[]} cells @param {any} cfg */
function paint(rows, cells, cfg) {
  const now = Date.now();
  for (const el of cells) {
    const c = leadCell(rows[el.dataset.lt ?? ""], now, cfg.leadTimes.staleAfterDays, cfg.tz);
    el.dataset.state = c.state;
    const val = el.querySelector("[data-lt-val]"), note = el.querySelector("[data-lt-note]");
    if (val) val.textContent = c.state === "missing" ? "Ask us" : c.value;
    if (note) note.textContent = c.note;
  }
}
