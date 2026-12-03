// @ts-check
/** School kit additions to the shared Eleventy setup: home sections, the term card and the open morning as first painted. */
import { HOME_PARTS } from "./home.js";
import { currentTerm, laterTerms, termEvents, termProgress, nextEvent, weekLine, nextOpenMorning } from "./lib/school.js";
import { ukDate } from "../../core/lib/diary.js";

/** @param {any} eleventyConfig */
export default function schoolKit(eleventyConfig) {
  eleventyConfig.addGlobalData("homeParts", { order: Object.keys(HOME_PARTS), paths: HOME_PARTS });
  // The term card as the page first shows it (the script keeps it current on the day).
  eleventyConfig.addFilter("termCard", (/** @type {any} */ site, /** @type {string} */ today) => {
    const t = currentTerm(site.schoolTerms.items, today);
    if (!t) return null;
    const rows = termEvents(t, site.openDays?.items ?? [], site.schoolTerms.words);
    const nx = nextEvent(rows, today);
    return { term: t, rows: rows.map((r) => ({ ...r, gone: (r.end ?? r.date) < today, next: r === nx })), line: weekLine(t, rows, today), share: termProgress(t, today).share, later: laterTerms(site.schoolTerms.items, t).slice(0, 2) };
  });
  eleventyConfig.addFilter("nextOpenMorning", (/** @type {any} */ site, /** @type {string} */ today) => nextOpenMorning(site.schoolTerms.items, today));
  // "Sat 27 Feb" and "Saturday 27 February 2027".
  eleventyConfig.addFilter("dayShort", (/** @type {string} */ d) => { const x = new Date(`${d}T12:00:00Z`); return `${x.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })} ${x.getUTCDate()} ${x.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}`; });
  eleventyConfig.addFilter("dayLong", (/** @type {string} */ d, /** @type {boolean} */ weekday = true) => ukDate(d, weekday));
}
