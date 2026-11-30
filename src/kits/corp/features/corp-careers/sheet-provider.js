// @ts-check
/**
 * Vacancies for client sites: reads the firm's published sheet (CSV: id, title, type, place, closes, line, salary).
 * Fails closed: null when the sheet can't be read (the page then asks the visitor to get in touch).
 */
import { jobsFromCsv } from "../../lib/corp.js";

const TIMEOUT_MS = 6000;

export const sheetCareers = {
  /** @param {any} ctx @param {string} today */
  async load(ctx, today) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(ctx.data.corp.careers.csvUrl, { signal: controller.signal, cache: "no-store", credentials: "omit" });
      return res.ok ? jobsFromCsv(await res.text(), today) : null;
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  },
};
