// @ts-check
/**
 * DEMO ONLY. The crep demo's example order: a suede pair drying after its re-dye, updated twenty-five minutes ago.
 * Any other number is unknown. Never bundled into client sites.
 */
import { pairFromCsv } from "../kits/crep/lib/status.js";
import { zonedNow, formatTime24 } from "../core/lib/hours.js";

/** @type {import("../kits/crep/features/crep-status/crep-status.js").StatusProvider} */
export const simulatedStatus = {
  async load(ctx, code) {
    const tz = ctx.data.hours.timezone, now = zonedNow(new Date(), tz), cfg = /** @type {any} */ (ctx.data).crep.status;
    const at = `${now.date} ${formatTime24(Math.max(0, now.minutes - 25))}`;
    const rows = [
      "order,pair,work,stage,note,ready,updated_at",
      `${cfg.example},"Grey suede low-tops, UK 8","Deep clean, suede re-dye, protection",drying,"Re-dyed this morning. Drying until tomorrow, then brushed and protected.","Friday, from midday",${at}`,
    ];
    return pairFromCsv(rows.join("\n"), code, Date.now(), tz, 48, cfg.stages);
  },
};
