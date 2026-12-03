// @ts-check
/**
 * Where's my pair, for client sites: the shop's sheet published as CSV (order, pair, work, stage, note, ready,
 * updated_at), read with a timeout and kept for a minute. No customer names in it. Fails closed.
 */
import { pairFromCsv } from "../../lib/status.js";

const TIMEOUT_MS = 6000;
/** @type {{ at: number, text: Promise<string|null> }|null} */
let cache = null;

/** @type {import("./crep-status.js").StatusProvider} */
export const sheetStatus = {
  async load(ctx, code) {
    const cfg = /** @type {any} */ (ctx.data).crep.status;
    if (!cache || Date.now() - cache.at > 60_000) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
      cache = { at: Date.now(), text: fetch(cfg.csvUrl, { signal: controller.signal, cache: "no-store", credentials: "omit" }).then((r) => (r.ok ? r.text() : null), () => null).finally(() => clearTimeout(timer)) };
    }
    const text = await cache.text;
    if (text === null) return { ok: false, reason: "unreadable" };
    return pairFromCsv(text, code, Date.now(), ctx.data.hours.timezone, cfg.staleAfterHours, cfg.stages);
  },
};
