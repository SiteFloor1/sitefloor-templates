// @ts-check
/**
 * Crep cleaners: prices by service and material, the day a pair comes back, and the order as a WhatsApp message.
 * Every price, turnaround and service is the shop's own (site.json `crep`). A service with no price for a material
 * isn't offered on it. "Back by" counts the shop's own open days from its hours (closed days and bank-holiday
 * exceptions don't count), starting the day after drop-off.
 */
import { rangesFor, addDays } from "../../../core/lib/hours.js";
import { gbp } from "../../../core/lib/text.js";

/** @typedef {{ id: string, name: string, plural?: string, days: number, from?: boolean, prices: Record<string, number>, note?: string }} Service */
/** @typedef {{ id: string, name: string }} Material */

const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The price of a service on a material, or null when the shop doesn't offer it on that material. @param {Service} s @param {string} material */
export function priceFor(s, material) {
  const p = s.prices?.[material];
  return typeof p === "number" && p >= 0 ? p : null;
}

/** The lowest price of a service across materials, and whether "from" must be said. @param {Service} s @returns {{ price: number, from: boolean }|null} */
export function lowest(s) {
  const all = Object.values(s.prices ?? {}).filter((p) => typeof p === "number");
  if (!all.length) return null;
  const min = Math.min(...all);
  return { price: min, from: !!s.from || all.some((p) => p !== min) };
}

/** "£25" or "from £25". @param {number} price @param {boolean} from */
export const priceWords = (price, from) => `${from ? "from " : ""}${gbp(price)}`;

/**
 * The day a pair dropped off today is ready: `days` of the shop's open days after today.
 * @param {string} today YYYY-MM-DD @param {number} days @param {import("../../../core/lib/hours.js").Hours} hours @returns {string} YYYY-MM-DD
 */
export function backBy(today, days, hours) {
  let d = today, left = Math.max(1, Math.round(days)), guard = 0;
  while (left > 0 && guard++ < 120) {
    d = addDays(d, 1);
    if (rangesFor(hours, d).ranges.length) left--;
  }
  return d;
}

/** "Saturday" within the next six days, otherwise "Saturday 12 Dec". @param {string} ymd @param {string} today */
export function dayWords(ymd, today) {
  const d = new Date(`${ymd}T12:00:00Z`);
  const gap = Math.round((d.getTime() - new Date(`${today}T12:00:00Z`).getTime()) / 86400000);
  const wd = WEEKDAYS[d.getUTCDay()];
  return gap >= 1 && gap <= 6 ? wd : `${wd} ${d.getUTCDate()} ${SHORT_MONTHS[d.getUTCMonth()]}`;
}

/**
 * The hero's line for one service: what, the price, the day. "Repaints, from £60. Back by Saturday 12 Dec."
 * @param {Service} s @param {string} today @param {import("../../../core/lib/hours.js").Hours} hours
 */
export function lineFor(s, today, hours) {
  const low = lowest(s);
  if (!low) return "";
  return `${s.plural || s.name}, ${priceWords(low.price, low.from)}. Back by ${dayWords(backBy(today, s.days, hours), today)}.`;
}

/**
 * What the chosen services cost on a material and how many open days they take (the longest of them).
 * @param {Service[]} services @param {string} material @param {string[]} picked
 * @returns {{ items: { id: string, name: string, price: number, from: boolean }[], total: number, from: boolean, days: number }}
 */
export function quote(services, material, picked) {
  const items = [];
  let total = 0, from = false, days = 0;
  for (const s of services) {
    if (!picked.includes(s.id)) continue;
    const p = priceFor(s, material);
    if (p === null) continue;
    items.push({ id: s.id, name: s.name, price: p, from: !!s.from });
    total += p; from = from || !!s.from; days = Math.max(days, s.days);
  }
  return { items, total, from, days };
}

/** "deep clean", "deep clean and suede re-dye", "deep clean, suede re-dye and protection". @param {string[]} names */
export function listWords(names) {
  const n = names.map((x, i) => (i === 0 ? x : x.charAt(0).toLowerCase() + x.slice(1)));
  if (n.length <= 1) return n[0] ?? "";
  return `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

/**
 * The builder's answer as one sentence, or the nudge when nothing is chosen.
 * @param {Material} m @param {ReturnType<typeof quote>} q @param {string} today @param {import("../../../core/lib/hours.js").Hours} hours
 */
export function quoteWords(m, q, today, hours) {
  if (!q.items.length) return `${m.name}. Tap what they need.`;
  return `${m.name}, ${listWords(q.items.map((i) => i.name)).toLowerCase()}: ${priceWords(q.total, q.from)}. Back by ${dayWords(backBy(today, q.days, hours), today)}.`;
}

/**
 * The order as the shop receives it on WhatsApp.
 * @param {string} opener the shop's own first line @param {Material} m @param {ReturnType<typeof quote>} q @param {string} how "Drop off" or "Post"
 */
export function orderMessage(opener, m, q, how) {
  const rows = q.items.map((i) => `- ${i.name}: ${priceWords(i.price, i.from)}`);
  return [opener, `Upper: ${m.name}`, ...rows, `Total: ${priceWords(q.total, q.from)}`, `${how}.`].join("\n");
}
