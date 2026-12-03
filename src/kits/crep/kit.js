// @ts-check
/**
 * The crep kit (sneaker cleaning and restoration; never a shoe shop): everything the shared build needs to know about
 * it, in one file. src/features/registry.js finds this file by itself. What each export is for: docs/ARCHITECTURE.md,
 * "A kit registers itself". The kit is built around the shop's own upright clips: the hero film and Our work take them.
 */
import { checkCrep } from "./config.js";

const K = "src/kits/crep/features";

/** The kit's own features, in the order their CSS and scripts load. @type {(import("../../features/registry.js").Feature|string)[]} */
export const features = [
  { id: "crep-film", dir: `${K}/crep-film`, minPlan: "starter", kits: ["crep"], requires: ["crep"], js: true,
    summary: "The film and the line: the shop's own clip (wide on a laptop, upright on a phone) with one line under it that says a service, its price and the day it comes back, worked out from the shop's hours." },
  { id: "crep-builder", section: "builder", dir: `${K}/crep-builder`, minPlan: "signature", kits: ["crep"], requires: ["crep"], js: true,
    summary: "The clean builder (CREP-6): tap what they're made of (a real photograph each) and what they need; the price and the day come back as one sentence and the order goes on WhatsApp." },
  { id: "crep-prices", section: "prices", dir: `${K}/crep-prices`, minPlan: "starter", kits: ["crep"], requires: ["crep"], js: false,
    summary: "Prices by service and material (CREP-1), with the open days each takes." },
  { id: "crep-work", section: "work", dir: `${K}/crep-work`, minPlan: "plus", kits: ["crep"], requires: ["work", "workPage"], page: "our-work", js: true,
    summary: "Our work: the shop's own upright clips as a wall, each played on tap, with the work it shows." },
  { id: "crep-save", dir: `${K}/crep-save`, minPlan: "plus", kits: ["crep"], requires: ["save"], js: false,
    summary: "Can you save these? (CREP-4): a WhatsApp that asks for the photos the shop needs to answer." },
  { id: "crep-handover", section: "handover", dir: `${K}/crep-handover`, minPlan: "starter", kits: ["crep"], requires: ["handover"], js: false,
    summary: "Bring them or post them (CREP-2): the drop-off hours from the shop's own, and posting in one sentence." },
  { id: "crep-prices-page", dir: `${K}/crep-prices-page`, minPlan: "plus", kits: ["crep"], requires: ["pricesPage"], needs: ["crep-prices"], page: "prices", js: false,
    summary: "Services and prices: the whole table, the notes on each service and how to order." },
  { id: "crep-post", dir: `${K}/crep-post`, minPlan: "plus", kits: ["crep"], requires: ["handover", "postPage"], needs: ["crep-handover"], page: "post", js: false,
    summary: "Send by post: the shop's own steps, the return postage and the address to send to." },
  { id: "crep-slip", dir: `${K}/crep-slip`, minPlan: "signature", kits: ["crep"], requires: ["crep"], needs: ["crep-post"], js: true,
    summary: "The packing slip (CREP-7): the order written out to print and put in the box, made in the browser, nothing stored." },
  { id: "crep-status", dir: `${K}/crep-status`, minPlan: "plus", kits: ["crep"], requires: ["status", "statusPage"], page: "status", js: true,
    summary: "Where's my pair? (CREP-3): an order number against the shop's own sheet. Unknown, stale or unreadable shows a plain sentence, never a wrong stage." },
  { id: "crep-restorations", dir: `${K}/crep-restorations`, minPlan: "plus", kits: ["crep"], requires: ["restorations", "restorationsPage"], page: "restorations", js: false,
    summary: "Restorations: repaints, re-dyes and sole work in the shop's words, with what it doesn't do." },
  { id: "crep-aftercare", dir: `${K}/crep-aftercare`, minPlan: "plus", kits: ["crep"], requires: ["aftercare", "aftercarePage"], page: "aftercare", js: false,
    summary: "Aftercare by material (CREP-5): the shop's own steps for each upper, and the one thing never to do." },
  { id: "crep-faq", dir: `${K}/crep-faq`, minPlan: "signature", kits: ["crep"], requires: ["questions", "faqPage"], needs: ["questions"], page: "faq", js: false,
    summary: "Every question on one page, by topic." },
];

/** Shared features a crep cleaner never offers on this kit (its work is film, shown by crep-work). */
export const refuses = ["gallery", "work", "photo-band", "team", "page-links", "vouchers", "seasonal", "reviews", "custom-pages"];

/** Checks this kit's settings in site.json (runs for every site; it returns early for other kits). */
export const check = checkCrep;

/** What this kit's browser scripts read from the page, only for the features that are on. @param {any} site */
export function pageData(site) {
  const on = (/** @type {string} */ id) => site.features.includes(id);
  const c = site.crep;
  return {
    crep: c ? {
      materials: c.materials.map((/** @type {any} */ m) => ({ id: m.id, name: m.name })),
      services: c.services.map((/** @type {any} */ s) => ({ id: s.id, name: s.name, plural: s.plural, days: s.days, from: !!s.from, prices: s.prices })),
      line: c.line, order: c.order,
      status: on("crep-status") ? { source: site.status.source, csvUrl: site.status.csvUrl, staleAfterHours: site.status.staleAfterHours, stages: site.status.stages, example: site.status.example } : null,
      place: [site.business.name, site.location.streetAddress, `${site.location.locality} ${site.location.postcode}`],
      returnPost: site.handover?.post?.returnPost ?? "",
    } : null,
  };
}

/**
 * Live data: simulated on a demo (src/demo), the shop's published Google Sheet otherwise.
 * @type {import("../../features/registry.js").Provider[]}
 */
export const providers = [
  {
    key: "crepStatus",
    on: (site, enabled) => enabled.has("crep-status") && !!site.status,
    simulated: (site) => site.status.source === "simulated",
    demo: { from: "src/demo/crep-status-provider.js", name: "simulatedStatus" },
    live: { from: "src/kits/crep/features/crep-status/sheet-provider.js", name: "sheetStatus" },
  },
];

/** What this kit adds to the security policy: the shop's sheet, when order status reads one. @param {any} site @returns {import("../../features/registry.js").KitCsp} */
export function csp(site) {
  return { sheets: !!site.features?.includes("crep-status") && site.status?.source === "sheet" };
}
