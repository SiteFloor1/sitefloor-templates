// @ts-check
/**
 * The corporate kit's pure logic: certificates that leave the page on their expiry date, lead-time cells that say when
 * they were updated and turn "old" after a set number of days, vacancies that close themselves, the quote email, the
 * audit-visit calendar file and the Green Claims checks. No DOM, so every rule is unit-tested.
 * Dates are calendar days (YYYY-MM-DD) compared as strings; times are ms since the epoch.
 */
import { parseCsv, parseSheetTime } from "../../../core/lib/sheet.js";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const SHORT = MONTHS.map((m) => m.slice(0, 3));
const DAY = 864e5;

/** @param {any} v @returns {v is string} */
export const isYmd = (v) => typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));

/**
 * A date typed in a Google Sheet as the sheet publishes it: "2026-12-20", or "20/12/2026" (a UK-locale sheet, day
 * first, the same order parseSheetTime reads). Returns YYYY-MM-DD, or "" when it isn't a real calendar date.
 * @param {string} v
 */
export function sheetDay(v) {
  const s = String(v ?? "").trim();
  if (isYmd(s)) return s;
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s);
  if (!m) return "";
  const ymd = `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return isYmd(ymd) && new Date(`${ymd}T00:00:00Z`).getUTCDate() === Number(m[1]) ? ymd : "";
}

/** "14 March 2028" @param {string} ymd */
export function longDate(ymd) {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** A certificate is shown up to and including its expiry day. @param {{ expires: string }} c @param {string} today */
export const certCurrent = (c, today) => isYmd(c?.expires) && c.expires >= today;

/** The certificates still current today, in the order given. @param {any[]} items @param {string} today */
export const currentCerts = (items, today) => (items ?? []).filter((c) => certCurrent(c, today));

/** A vacancy shows up to and including its closing day. @param {{ closes: string }} job @param {string} today */
export const jobOpen = (job, today) => isYmd(job?.closes) && job.closes >= today;

/**
 * One live cell (a lead time, the next free machine time): its value, and when it was updated.
 * "ok" up to staleDays old, "old" after that (shown struck through, asking for today's figure), "missing" when there is
 * no value or no readable time. Never shown as current when it isn't.
 * @param {{ value?: string, updated?: number } | undefined} row @param {number} nowMs @param {number} staleDays @param {string} timeZone
 * @returns {{ state: "ok"|"old"|"missing", value: string, note: string }}
 */
export function leadCell(row, nowMs, staleDays, timeZone) {
  if (!row || !row.value || !row.value.trim() || !Number.isFinite(row.updated)) return { state: "missing", value: "", note: "Ask us for today's figure" };
  const u = /** @type {number} */ (row.updated);
  const day = (/** @type {number} */ ms) => new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
  const label = (() => { const [, m, d] = day(u).split("-").map(Number); return `${d} ${SHORT[m - 1]}`; })();
  if (u > nowMs + 5 * 60e3) return { state: "missing", value: "", note: "Ask us for today's figure" }; // a time in the future is a mistake
  if ((nowMs - u) / DAY > staleDays) return { state: "old", value: row.value.trim(), note: `Old: updated ${label}, ask us for today's` };
  return { state: "ok", value: row.value.trim(), note: `Updated ${day(u) === day(nowMs) ? "today" : label}` };
}

/**
 * The firm's lead-time sheet: one row per cell, columns key, value, updated (in any order, header row first).
 * Unknown keys are ignored; an unreadable time leaves the row without one (so it shows as "missing").
 * @param {string} csv @param {string} timeZone @returns {Record<string, { value: string, updated: number }>}
 */
export function leadRowsFromCsv(csv, timeZone) {
  const [head, ...rows] = parseCsv(csv);
  if (!head) return {};
  const col = (/** @type {string} */ n) => head.findIndex((h) => h.trim().toLowerCase() === n);
  const k = col("key"), v = col("value"), t = col("updated");
  if (k < 0 || v < 0 || t < 0) return {};
  /** @type {Record<string, { value: string, updated: number }>} */ const out = {};
  for (const r of rows) {
    const key = (r[k] ?? "").trim();
    if (key) out[key] = { value: (r[v] ?? "").trim(), updated: parseSheetTime(r[t] ?? "", timeZone) };
  }
  return out;
}

/**
 * The firm's vacancies sheet: columns id, title, type, place, closes, line, salary (salary may be blank, and is then
 * never shown; closes as 2026-12-20 or 20/12/2026). Rows without a title or a readable closing date are dropped; closed ones are dropped.
 * @param {string} csv @param {string} today
 */
export function jobsFromCsv(csv, today) {
  const [head, ...rows] = parseCsv(csv);
  if (!head) return [];
  const idx = Object.fromEntries(["id", "title", "type", "place", "closes", "line", "salary"].map((n) => [n, head.findIndex((h) => h.trim().toLowerCase() === n)]));
  const get = (/** @type {string[]} */ r, /** @type {string} */ n) => (idx[n] >= 0 ? (r[idx[n]] ?? "").trim() : "");
  return rows.map((r) => ({ id: get(r, "id"), title: get(r, "title"), type: get(r, "type"), place: get(r, "place"), closes: sheetDay(get(r, "closes")), line: get(r, "line"), salary: get(r, "salary") || undefined }))
    .filter((j) => j.title && jobOpen(j, today));
}

/** @param {string} s */
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

/**
 * The quote request as an email body: the service, the buyer's answers to that service's questions, and how to reply.
 * Files (drawings, STEP models) are attached by the buyer in their own mail app; nothing is uploaded.
 * @param {{ firm: string, service: string, answers: { ask: string, answer: string }[], name: string, company: string, reach: string }} o
 */
export function quoteBody(o) {
  return [
    `Dear ${o.firm},`,
    "",
    `Please quote for: ${clean(o.service)}.`,
    "",
    ...o.answers.filter((a) => clean(a.answer)).map((a) => `${clean(a.ask)}: ${clean(a.answer)}`),
    "",
    "I'll attach the drawing to this email.",
    "",
    `Name: ${clean(o.name)}`,
    ...(clean(o.company) ? [`Company: ${clean(o.company)}`] : []),
    `How to reach me: ${clean(o.reach)}`,
  ].join("\n");
}

/** @param {string} s */
const icsText = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/**
 * The audit or site visit as a calendar file: one all-day event on the visit day (no time zone can move it), with the
 * site's rules for visitors in the description.
 * @param {{ date: string, firm: string, place: string, rules: string[], contact: string, stamp: string }} o stamp = UTC "YYYYMMDDTHHMMSSZ"
 */
export function visitIcs(o) {
  const next = new Date(Date.parse(`${o.date}T00:00:00Z`) + DAY).toISOString().slice(0, 10);
  const slug = o.firm.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//Sitefloor//${icsText(o.firm)} visit//EN`, "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:visit-${o.date}@${slug}`,
    `DTSTAMP:${o.stamp}`,
    `DTSTART;VALUE=DATE:${o.date.replace(/-/g, "")}`,
    `DTEND;VALUE=DATE:${next.replace(/-/g, "")}`,
    `SUMMARY:${icsText(`Visit to ${o.firm}`)}`,
    `DESCRIPTION:${icsText([...o.rules, `Your contact: ${o.contact}`].join("\n"))}`,
    `LOCATION:${icsText(o.place)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n") + "\r\n";
}

/**
 * Broad, absolute environmental claims (CMA Green Claims Code). A claim using one needs a named verification (who
 * checked it, how, when), not just a link. Matched on whole words with hyphens and spaces treated alike, so
 * "climate-neutral", "climate neutral" and "climateneutral" are the same; `*` ends a word stem ("sustainab*" catches
 * sustainable, sustainably, sustainability).
 */
export const ABSOLUTE_GREEN = ["carbon neutral", "carbon negative", "carbon positive", "carbon free", "zero carbon", "low carbon", "net zero", "climate positive", "climate neutral", "climate friendly", "zero emission*", "zero waste", "eco friendly", "environmentally friendly", "planet friendly", "earth friendly", "green", "greener", "greenest", "sustainab*", "100% recyclable", "fully recyclable", "biodegradable", "non toxic"];

/** @param {string} s */
const flat = (s) => String(s ?? "").toLowerCase().replace(/[‐-―-]+/g, " ").replace(/\s+/g, " ");

/** The absolute terms a claim uses, as listed in ABSOLUTE_GREEN. @param {string} claim */
export function absoluteTerms(claim) {
  const s = flat(claim);
  return ABSOLUTE_GREEN.filter((w) => {
    const stem = w.endsWith("*"), words = (stem ? w.slice(0, -1) : w).split(" ").map((x) => x.replace(/[%.]/g, (c) => `\\${c}`));
    return new RegExp(`(^|[^a-z0-9])${words.join(" ?")}${stem ? "[a-z]*" : ""}([^a-z0-9]|$)`).test(s);
  });
}

/** Local time in a zone as "07:42". @param {string} timeZone @param {number} ms */
export const clock = (timeZone, ms) => new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms));

/** @param {any} tz */
export function knownZone(tz) {
  try { new Intl.DateTimeFormat("en-GB", { timeZone: tz }); return typeof tz === "string" && tz.length > 0; } catch { return false; }
}
