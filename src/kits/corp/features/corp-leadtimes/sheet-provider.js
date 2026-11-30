// @ts-check
/** Lead-time cells for client sites: reads the firm's published sheet (CSV: key, value, updated). Fails closed. */
import { leadRowsFromCsv } from "../../lib/corp.js";

const TIMEOUT_MS = 6000;

export const sheetLeadTimes = {
  /** @param {any} ctx @returns {Promise<Record<string, { value: string, updated: number }>>} */
  async load(ctx) {
    const cfg = ctx.data.corp;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(cfg.leadTimes.csvUrl, { signal: controller.signal, cache: "no-store", credentials: "omit" });
      return res.ok ? leadRowsFromCsv(await res.text(), cfg.tz) : {};
    } catch {
      return {};
    } finally {
      clearTimeout(timer);
    }
  },
};
