// @ts-check
/**
 * The corporate B2B kit (regional engineering, manufacturing, IT services, logistics and consultancy firms):
 * everything the shared build needs to know about it, in one file. src/features/registry.js finds this file by itself
 * (every src/kits/<kit>/kit.js), so adding or changing this kit never edits a shared file. What each export is for:
 * docs/ARCHITECTURE.md, "A kit registers itself". Plan and honesty rules: docs/trades/corporate/playbook.md.
 */
import { checkCorp } from "./config.js";

const K = "src/kits/corp/features";

/** The kit's own features, in the order their CSS and scripts load. @type {(import("../../features/registry.js").Feature|string)[]} */
export const features = [
  // --- corp (trade/corporate) ---
  // B2B buyers check a supplier against a list: what you do and its limits, certificates, who to contact, lead times,
  // where you are. Starter: the title block of facts, services, routed contacts, certificates. Plus: industries, live
  // lead-time cells, the quote request, careers, the audit-visit pass, capability and case studies. Signature: the
  // quote asked inside the title block, the first-article report, offices with local time, sustainability and press.
  { id: "corp-titleblock", dir: `${K}/corp-titleblock`, minPlan: "starter", kits: ["corp"], requires: ["titleblock"], js: true,
    summary: "The title block (CORP-1): the firm's photograph of its work in a drawing border with up to three leader labels from that part's drawing, and beside it the facts a buyer pastes into a supplier form (materials, tolerance, quantities, site), ending in the quote cell." },
  { id: "corp-services", dir: `${K}/corp-services`, minPlan: "starter", kits: ["corp"], requires: ["scope"], js: false,
    summary: "Services with their limits (CORP-1): each service in one line and what it can and can't take (sizes, volumes, contract types), as the firm states them." },
  { id: "corp-photo", dir: `${K}/corp-photo`, minPlan: "starter", kits: ["corp"], requires: ["floorPhoto"], js: false,
    summary: "One full-width photograph of the firm's own work (the shop floor, the depot, a part) with one line beneath it." },
  { id: "corp-contacts", dir: `${K}/corp-contacts`, minPlan: "starter", kits: ["corp"], requires: ["contacts"], js: true,
    summary: "Routed enquiry (CORP-1): pick what it's about and see the named person who handles it, their role and direct line; the email opens addressed to them. No anonymous form." },
  { id: "corp-certificates", dir: `${K}/corp-certificates`, minPlan: "starter", kits: ["corp"], requires: ["certificates"], js: true,
    summary: "Certificates: standard, scope, number, issuing body and expiry, each linked to the register it can be checked on. One past its expiry date leaves the page by itself, at build and in the browser." },
  { id: "corp-industries", dir: `${K}/corp-industries`, minPlan: "plus", kits: ["corp"], requires: ["industries"], js: false,
    summary: "Industries (CORP-6): a tile per sector the firm works for, each with a photograph of that sector's product and one line; no client names." },
  { id: "corp-leadtimes", dir: `${K}/corp-leadtimes`, minPlan: "plus", kits: ["corp"], requires: ["leadTimes"], needs: ["corp-titleblock"], js: true,
    summary: "Live cells in the title block: prototype and production lead times and the next free machine time, from the firm's sheet, each saying when it was updated. Older than seven days (or the firm's setting) it shows as old and asks the buyer to get in touch; never shown as current when it isn't." },
  { id: "corp-quote", dir: `${K}/corp-quote`, minPlan: "plus", kits: ["corp"], requires: ["quote", "contacts"], needs: ["corp-contacts"], page: "quote", js: true,
    summary: "Request a quote: pick the service and answer its few questions (drawing format and revision, material, quantities, deadline); the email opens addressed to the person who quotes, ready for the buyer to attach the drawing. Nothing is uploaded." },
  { id: "corp-careers", dir: `${K}/corp-careers`, minPlan: "plus", kits: ["corp"], requires: ["careers"], page: "careers", js: true,
    summary: "Careers (CORP-3): the firm's vacancies from its sheet, each closing itself after its closing date; a salary only where the firm gives one, never estimated." },
  { id: "corp-visit-pass", dir: `${K}/corp-visit-pass`, minPlan: "plus", kits: ["corp"], requires: ["visiting", "contacts"], needs: ["corp-contacts"], page: "visiting", js: true,
    summary: "The audit-visit pass: where to arrive (visitors, goods-in, parking), the site's rules for visitors, who hosts you, and the visit day as a calendar file (.ics) with the rules in it." },
  { id: "corp-capability", dir: `${K}/corp-capability`, minPlan: "plus", kits: ["corp"], requires: ["capability"], page: "capability", js: false,
    summary: "Capability: the machines, software or vehicles by make, model and size, grouped, as the firm lists them." },
  { id: "corp-cases", dir: `${K}/corp-cases`, minPlan: "plus", kits: ["corp"], requires: ["cases"], page: "cases", js: false,
    summary: "Case studies (CORP-2): what was made, for which sector, and the result the customer supplied; on a client only with the customer's written permission (who and when). The demo's are samples and can't reach a client." },
  { id: "corp-quote-block", dir: `${K}/corp-quote-block`, minPlan: "signature", kits: ["corp"], requires: ["quote", "contacts"], needs: ["corp-quote", "corp-titleblock"], js: true,
    summary: "The title block as the quote request (the showpiece): \"Request a quote\" turns the block's cells into fields (service, its questions, name and how to reply) and the email opens addressed to the estimator." },
  { id: "corp-industry-pages", dir: `${K}/corp-industry-pages`, minPlan: "signature", kits: ["corp"], requires: ["industries"], needs: ["corp-industries"], page: "industry", collection: true, js: false,
    summary: "A page per industry: the sector's photograph with its own title block (what the firm makes for it, materials, quantities, the standards it holds for it, each checked against its current certificates), a related case study, the quote cell and the other sectors. The pages count as one." },
  { id: "corp-fai", dir: `${K}/corp-fai`, minPlan: "signature", kits: ["corp"], requires: ["fai"], js: false,
    summary: "The first-article report beside the part: the firm's own redacted inspection report (features, nominal, tolerance, measured, result) set beside the part's photograph." },
  { id: "corp-offices", dir: `${K}/corp-offices`, minPlan: "signature", kits: ["corp"], requires: ["offices"], js: true,
    summary: "Offices with local time (CORP-4), for firms with more than one site: each site on a drawn outline of the UK (no map tiles, no requests), what happens there and the time there now. A single-site firm leaves it off (the title block shows its time, the visit section its address and hours); never an invented network." },
  { id: "corp-sustainability", dir: `${K}/corp-sustainability`, minPlan: "signature", kits: ["corp"], requires: ["sustainability"], page: "sustainability", js: false,
    summary: "Sustainability: specific claims only, each with its evidence linked and its date (CMA Green Claims Code). An absolute claim such as \"carbon neutral\" or \"net zero\" is refused unless it names who verified it, how and when." },
  { id: "corp-press", dir: `${K}/corp-press`, minPlan: "signature", kits: ["corp"], requires: ["press", "contacts"], needs: ["corp-contacts"], page: "press", js: false,
    summary: "Press and media (CORP-5): the press contact, a short factual description of the firm, and the approved logos and photographs to save." },
  { id: "corp-measure", dir: `${K}/corp-measure`, minPlan: "signature", kits: ["corp"], requires: ["titleblock"], needs: ["corp-titleblock"], js: true,
    summary: "Tap to measure (client only): points on the firm's own part photograph that draw out a dimension, its tolerance and how it was checked, copied from that part's drawing. Needs the client's own part and figures, so it is never on a demo." },
];

// A B2B firm sells on its work, certificates and people's direct lines: no vouchers, feeds, team grids or reviews.
export const refuses = ["gallery", "work", "seasonal", "photo-band", "page-links", "team", "vouchers", "custom-pages", "reviews", "plan-visit"];
// Tap to measure needs the client's own part photograph and drawing figures.
// Offices with local time only make sense with two or more real sites, which a single-site demo hasn't got.
export const clientOnly = ["corp-measure", "corp-offices"];
// The company's legal details are on every corp site (footer), whatever features are on.
export const settings = ["company"];

/** Checks this kit's settings in site.json (runs for every site; it returns early for other kits). */
export const check = checkCorp;

// What this kit's browser scripts read from the page (clientData), only for the features that are on.
/** @param {any} site */
export function pageData(site) {
  const on = (/** @type {string} */ id) => site.features.includes(id);
  const demo = site.mode === "demo";
  const lt = site.leadTimes, ca = site.careers, ct = site.contacts, q = site.quote;
  return {
    corp: {
      firm: site.business.name,
      tz: site.hours.timezone,
      leadTimes: on("corp-leadtimes") ? { csvUrl: lt.source === "sheet" ? lt.csvUrl : undefined, staleAfterDays: lt.staleAfterDays ?? 7,
        cells: lt.cells.map((/** @type {any} */ c) => ({ key: c.key, label: c.label, sample: demo ? c.sample : undefined })) } : null,
      careers: on("corp-careers") ? { csvUrl: ca.source === "sheet" ? ca.csvUrl : undefined, apply: ca.apply, items: demo ? ca.items : undefined } : null,
      contacts: on("corp-contacts") ? { people: ct.people, subjects: ct.subjects } : null,
      quote: on("corp-quote") ? { to: q.to, services: q.services } : null,
      visit: on("corp-visit-pass") ? { place: `${site.location.streetAddress}, ${site.location.locality} ${site.location.postcode}`, rules: site.visiting.rules, contact: site.visiting.contact } : null,
    },
  };
}

/**
 * Live data: lead-time cells and vacancies read a simulation on a demo (src/demo), the firm's published sheet otherwise.
 * @type {import("../../features/registry.js").Provider[]}
 */
export const providers = [
  {
    key: "corpLeadTimes",
    on: (site, enabled) => enabled.has("corp-leadtimes"),
    simulated: (site) => site.leadTimes?.source === "simulated",
    demo: { from: "src/demo/corp-leadtimes-provider.js", name: "simulatedLeadTimes" },
    live: { from: "src/kits/corp/features/corp-leadtimes/sheet-provider.js", name: "sheetLeadTimes" },
  },
  {
    key: "corpCareers",
    on: (site, enabled) => enabled.has("corp-careers"),
    simulated: (site) => site.careers?.source === "sample",
    demo: { from: "src/demo/corp-careers-provider.js", name: "sampleCareers" },
    live: { from: "src/kits/corp/features/corp-careers/sheet-provider.js", name: "sheetCareers" },
  },
];

/** What this kit adds to the site's Content-Security-Policy. @param {any} site @returns {import("../../features/registry.js").KitCsp} */
export function csp(site) {
  const f = site.features ?? [];
  return { sheets: (f.includes("corp-leadtimes") && site.leadTimes?.source === "sheet") || (f.includes("corp-careers") && site.careers?.source === "sheet") };
}
