// @ts-check
/** Crep kit additions to the shared Eleventy setup: home sections, and the line and the builder as first painted. */
import { HOME_PARTS } from "./home.js";
import { lineFor, lowest, priceWords, quote, quoteWords } from "./lib/crep.js";

/** @param {any} eleventyConfig */
export default function crepKit(eleventyConfig) {
  eleventyConfig.addGlobalData("homeParts", { order: Object.keys(HOME_PARTS), paths: HOME_PARTS });
  // The line under the film as the page first shows it (the script keeps it to the visitor's day and moves it on).
  eleventyConfig.addFilter("crepLine", (/** @type {any} */ site, /** @type {string} */ today) => {
    const s = site.crep.services.find((/** @type {any} */ x) => x.id === site.crep.line[0]);
    return s ? lineFor(s, today, site.hours) : "";
  });
  // The builder's sentence with its starting choice: the first material and the first service.
  eleventyConfig.addFilter("crepStart", (/** @type {any} */ site, /** @type {string} */ today) => {
    const m = site.crep.materials[0], first = site.crep.services[0];
    return quoteWords(m, quote(site.crep.services, m.id, first.prices[m.id] === undefined ? [] : [first.id]), today, site.hours);
  });
  // A service's lowest price in words and its days, for pages that mention it.
  eleventyConfig.addFilter("crepService", (/** @type {any} */ site, /** @type {string} */ id) => {
    const s = site.crep.services.find((/** @type {any} */ x) => x.id === id), low = s && lowest(s);
    return s && low ? { name: s.name, days: s.days, priceWords: priceWords(low.price, low.from).replace(/^f/, "F") } : null;
  });
  eleventyConfig.addFilter("crepMaterial", (/** @type {any} */ site, /** @type {string} */ id) => site.crep.materials.find((/** @type {any} */ x) => x.id === id));
}
