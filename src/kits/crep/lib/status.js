// @ts-check
/**
 * Where's my pair: one row per order in the shop's published sheet, found by the order number on its WhatsApp reply.
 * The sheet holds the order number, a short description of the pair (never the customer's name), the work, the stage,
 * the shop's note and the day it will be ready. An unknown number, a stale sheet or one that can't be read shows a
 * plain sentence and no stage: never a wrong one.
 */
import { parseCsv, parseSheetTime } from "../../../core/lib/sheet.js";

/** @typedef {{ id: string, name: string }} Stage */
/** @typedef {{ code: string, pair: string, work: string, stage: string, stageName: string, note: string, ready: string, updated: number }} Pair */
/** @typedef {{ ok: true, pair: Pair } | { ok: false, reason: "unknown"|"stale"|"unreadable" }} Lookup */

/** Order numbers as the shop writes them: letters, numbers and dashes, any case. @param {unknown} v */
export const normaliseOrder = (v) => String(v ?? "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);

/** A row's time may run this far ahead of the visitor's clock before it counts as a typo. */
const FUTURE_SLACK_MS = 5 * 60_000;

/**
 * @param {string} text @param {string} code @param {number} nowMs @param {string} timeZone @param {number} staleAfterHours @param {Stage[]} stages
 * @returns {Lookup}
 */
export function pairFromCsv(text, code, nowMs, timeZone, staleAfterHours, stages) {
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, reason: "unreadable" };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (/** @type {string} */ k) => head.indexOf(k);
  if (["order", "stage", "updated_at"].some((k) => col(k) < 0)) return { ok: false, reason: "unreadable" };
  const want = normaliseOrder(code);
  if (!want) return { ok: false, reason: "unknown" };
  // An order can be on more than one row (a row added per update): the latest readable one speaks for it.
  const matches = rows.slice(1).filter((r) => normaliseOrder(r[col("order")]) === want);
  if (!matches.length) return { ok: false, reason: "unknown" };
  const timed = matches.map((r) => ({ r, at: parseSheetTime(String(r[col("updated_at")] ?? ""), timeZone) })).filter((x) => !Number.isNaN(x.at)).sort((a, b) => b.at - a.at);
  if (!timed.length) return { ok: false, reason: "unreadable" };
  const { r: row, at: updated } = timed[0];
  const cell = (/** @type {string} */ k) => (col(k) < 0 ? "" : String(row[col(k)] ?? "").trim());
  // A time ahead of now is a typo, not news.
  if (updated - nowMs > FUTURE_SLACK_MS) return { ok: false, reason: "unreadable" };
  if (nowMs - updated > staleAfterHours * 3600_000) return { ok: false, reason: "stale" };
  const stage = stages.find((s) => s.id === cell("stage").toLowerCase());
  if (!stage) return { ok: false, reason: "unreadable" };
  return { ok: true, pair: { code: want, pair: cell("pair").slice(0, 60), work: cell("work").slice(0, 90), stage: stage.id, stageName: stage.name, note: cell("note").slice(0, 240), ready: cell("ready").slice(0, 40), updated } };
}

/** "Updated just now", "Updated 40 minutes ago", "Updated 3 hours ago", "Updated yesterday". @param {number} updated @param {number} nowMs */
export function updatedWords(updated, nowMs) {
  const m = Math.max(0, Math.round((nowMs - updated) / 60_000));
  if (m < 2) return "Updated just now";
  if (m < 60) return `Updated ${m} minutes ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `Updated ${h} ${h === 1 ? "hour" : "hours"} ago`;
  return h < 48 ? "Updated yesterday" : `Updated ${Math.round(h / 24)} days ago`;
}
