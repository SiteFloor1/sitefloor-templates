// @ts-check
/**
 * DEMO ONLY. The crep demo's example order: a suede pair drying after its re-dye, updated twenty-five minutes ago,
 * ready on the shop's next open day (worked out on the day).
 * Any other number is unknown. Never bundled into client sites.
 */
import { pairFromCsv } from "../kits/crep/lib/status.js";
import { nextOpenDay, dayWords } from "../kits/crep/lib/crep.js";
import { zonedNow, formatTime24 } from "../core/lib/hours.js";

/** @type {import("../kits/crep/features/crep-status/crep-status.js").StatusProvider} */
export const simulatedStatus = {
  async load(ctx, code) {
    const tz = ctx.data.hours.timezone, now = zonedNow(new Date(), tz), cfg = /** @type {any} */ (ctx.data).crep.status;
    const at = `${now.date} ${formatTime24(Math.max(0, now.minutes - 25))}`;
    const ready = dayWords(nextOpenDay(now.date, ctx.data.hours), now.date);
    const rows = [
      "order,pair,work,stage,note,ready,updated_at",
      `${cfg.example},"Grey suede low-tops, UK 8","Deep clean, suede re-dye, protection",drying,"Re-dyed and drying until ${ready}, then brushed and protected.","${ready}, from midday",${at}`,
    ];
    return pairFromCsv(rows.join("\n"), code, Date.now(), tz, 48, cfg.stages);
  },
};
