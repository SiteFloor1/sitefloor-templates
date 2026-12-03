// @ts-check
/** Corporate kit additions to the shared Eleventy setup: the home sections, routing, certificates and dates. */
import { HOME_PARTS } from "./home.js";
import { leadFor } from "../../core/lib/route.js";
import { currentCerts, longDate } from "./lib/corp.js";
import { project, UK_PATH, UK_VIEWBOX } from "./lib/uk-map.js";

/** @param {any} eleventyConfig */
export default function corpKit(eleventyConfig) {
  eleventyConfig.addGlobalData("homeParts", { order: Object.keys(HOME_PARTS), paths: HOME_PARTS });
  // The person who handles a subject (contacts.subjects → contacts.people).
  eleventyConfig.addFilter("corpLead", (/** @type {string} */ id, /** @type {any} */ c) => leadFor(id, c?.subjects ?? [], c?.people ?? []) ?? {});
  eleventyConfig.addFilter("corpPerson", (/** @type {string} */ id, /** @type {any} */ c) => (c?.people ?? []).find((/** @type {any} */ p) => p.id === id) ?? {});
  // Certificates current on the build day (the browser removes any that expire later).
  eleventyConfig.addFilter("corpCurrent", (/** @type {any[]} */ items, /** @type {string} */ today) => currentCerts(items, today));
  // The offices map: a site's place on the UK outline, and the outline itself.
  eleventyConfig.addFilter("corpPin", (/** @type {any} */ o) => project(o.lat, o.lon));
  eleventyConfig.addGlobalData("corpUk", { path: UK_PATH, viewBox: UK_VIEWBOX });
  // An industry page's standards, kept only while a certificate for them is current on the build day, each with the
  // latest expiry among those certificates (the browser hides it after that day: client sites don't rebuild daily).
  eleventyConfig.addFilter("corpHeld", (/** @type {string[]} */ standards, /** @type {any[]} */ certs, /** @type {string} */ today) => {
    const cur = currentCerts(certs, today);
    return (standards ?? []).map((s) => ({ standard: s, expires: cur.filter((c) => c.standard === s).map((c) => c.expires).sort().pop() })).filter((h) => h.expires);
  });
  eleventyConfig.addFilter("corpDate", (/** @type {string} */ ymd) => longDate(ymd));
}
