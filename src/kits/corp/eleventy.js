// @ts-check
/** Corporate kit additions to the shared Eleventy setup: the home sections, routing, certificates and dates. */
import { HOME_PARTS } from "./home.js";
import { leadFor } from "../../core/lib/route.js";
import { currentCerts, longDate } from "./lib/corp.js";

/** @param {any} eleventyConfig */
export default function corpKit(eleventyConfig) {
  eleventyConfig.addGlobalData("homeParts", { order: Object.keys(HOME_PARTS), paths: HOME_PARTS });
  // The person who handles a subject (contacts.subjects → contacts.people).
  eleventyConfig.addFilter("corpLead", (/** @type {string} */ id, /** @type {any} */ c) => leadFor(id, c?.subjects ?? [], c?.people ?? []) ?? {});
  eleventyConfig.addFilter("corpPerson", (/** @type {string} */ id, /** @type {any} */ c) => (c?.people ?? []).find((/** @type {any} */ p) => p.id === id) ?? {});
  // Certificates current on the build day (the browser removes any that expire later).
  eleventyConfig.addFilter("corpCurrent", (/** @type {any[]} */ items, /** @type {string} */ today) => currentCerts(items, today));
  eleventyConfig.addFilter("corpDate", (/** @type {string} */ ymd) => longDate(ymd));
}
