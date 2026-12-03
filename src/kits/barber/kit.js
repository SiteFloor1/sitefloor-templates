// @ts-check
/**
 * The barber kit (barbers): everything the shared build needs to know about it, in one file.
 * src/features/registry.js finds this file by itself (every src/kits/<kit>/kit.js), so adding or changing this kit never
 * edits a shared file. What each export is for: docs/ARCHITECTURE.md, "A kit registers itself".
 */
import { readFade, GRADES, START } from "./lib/grade.js";

/** The kit's own features, in the order their CSS and scripts load. @type {(import("../../features/registry.js").Feature|string)[]} */
export const features = [
  { id: "chair-board", section: "chairs", dir: "src/kits/barber/features/chair-board", minPlan: "signature", kits: ["barber"], requires: ["staff", "chairBoard"], js: true,
    summary: "Optional walk-in board: who is free now. Barbers update it from a Google Form; each card shows its last update; stale or missing data is never shown." },
  { id: "build-your-cut", section: "cut", dir: "src/kits/barber/features/build-your-cut", minPlan: "signature", kits: ["barber"], requires: ["services", "extras", "staff"], js: true,
    summary: "Cut builder with live price, time and a side-profile diagram; books through the shop's booking channel." },
  { id: "style-guide", dir: "src/kits/barber/features/style-guide", minPlan: "signature", kits: ["barber"], requires: ["styleGuide"], page: "style-guide", js: true,
    summary: "Article page: face-shape picker, six fades, clipper grades, how to ask." },
  { id: "barber-grade", dir: "src/kits/barber/features/barber-grade", minPlan: "signature", kits: ["barber"], requires: ["services", "staff", "fadeGuide"], js: true,
    summary: "The fade read off the clipper grades: tap where it starts and ends; says what to ask for, the shop's price and time, and who cuts it most." },
  { id: "barber-film", dir: "src/kits/barber/features/barber-film", minPlan: "signature", kits: ["barber"], requires: ["barberFilm"], js: true,
    summary: "The shop on film: a short silent loop of the shop's own footage over the hero's still, with a Pause button." },
];

/** A before/after pair must be one real head, photographed by the shop: client sites only, never a demo. */
export const clientOnly = ["before-after"];

export { checkBarber as check } from "./config.js";

/** What the barber-grade script reads from the page. @param {any} site */
export function pageData(site) {
  return site.features?.includes("barber-grade") ? { fadeGuide: site.fadeGuide } : {};
}

/** The grade rail's starting reading, rendered on the server. @param {any} site */
export function buildData(site) {
  if (!site.features?.includes("barber-grade") || !site.fadeGuide) return {};
  return { fadeGrades: GRADES, fadeStartAt: START, fadeStart: readFade(START[0], START[1], site.fadeGuide, site.services ?? []) };
}

/** Shared features only some trades offer: this one does. */
export const uses = ["price-list", "price-page", "walk-in-queue", "fit-a-cut", "loyalty", "memberships", "before-after"];

/**
 * Live data: simulated on a demo (src/demo), the client's published Google Sheet otherwise.
 * @type {import("../../features/registry.js").Provider[]}
 */
export const providers = [
  {
    key: "chairBoard",
    local: "chairProvider", // the name it had before kits registered themselves; keeps the bundles byte-identical
    on: (site, enabled) => enabled.has("chair-board"),
    simulated: (site) => site.chairBoard?.source === "simulated",
    demo: { from: "src/demo/chair-provider.js", name: "simulatedProvider" },
    live: { from: "src/kits/barber/features/chair-board/sheet-provider.js", name: "sheetProvider" },
  },
];

/**
 * What this kit adds to the site's Content-Security-Policy (src/core/lib/seo.js): `sheets` when it reads a published
 * Google Sheet, and any other sources.
 * @param {any} site @returns {import("../../features/registry.js").KitCsp}
 */
export function csp(site) {
  return { sheets: site.chairBoard?.source === "sheet" }; // the chair board
}
