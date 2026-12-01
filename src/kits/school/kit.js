// @ts-check
/**
 * The school kit (independent prep and senior schools): everything the shared build needs to know about it, in one file.
 * src/features/registry.js finds this file by itself. What each export is for: docs/ARCHITECTURE.md, "A kit registers itself".
 * Safeguarding: no identifiable child's face on any page (README rule 1).
 */
import { checkSchool } from "./config.js";

const K = "src/kits/school/features";

/** The kit's own features, in the order their CSS and scripts load. @type {(import("../../features/registry.js").Feature|string)[]} */
export const features = [
  { id: "school-open", dir: `${K}/school-open`, minPlan: "starter", kits: ["school"], requires: ["schoolTerms", "visits"], optional: ["openDays"], js: false,
    summary: "Open mornings and visits (SCH-1): the next open morning from the school's own term dates, and a visit request ready to send." },
  { id: "school-fees", section: "fees", dir: `${K}/school-fees`, minPlan: "starter", kits: ["school"], requires: ["fees"], js: false,
    summary: "Fees as published (SCH-2): the school's own table per term, VAT included and said so, the date checked, extras in its words and a link to its bursary policy." },
  { id: "school-yearline", dir: `${K}/school-yearline`, minPlan: "plus", kits: ["school"], requires: ["admissions"], js: true,
    summary: "The year line (SCH-5): the parent gives a date of birth and sees the year group and September for every entry point, the school's deadlines worked out for that child (1 September cut-off), and one calendar file." },
  { id: "school-term", dir: `${K}/school-term`, minPlan: "plus", kits: ["school"], requires: ["schoolTerms"], optional: ["openDays"], js: true,
    summary: "The term card (SCH-3): this term's dates, how far through it is and what's next, the next two terms named, and every date in one calendar file." },
  { id: "school-day", dir: `${K}/school-day`, minPlan: "plus", kits: ["school"], requires: ["day", "dayPage"], page: "day", js: false,
    summary: "A day at the school (SCH-4): the day by the clock for day pupils and boarders, in the school's own times." },
  { id: "school-coach", section: "coach", dir: `${K}/school-coach`, minPlan: "signature", kits: ["school"], requires: ["coaches"], js: true,
    summary: "The school coach: the parent picks their town and sees each pick-up time, the arrival at school, the home time and the termly fare." },
  { id: "school-houses", dir: `${K}/school-houses`, minPlan: "signature", kits: ["school"], requires: ["houses", "housesPage"], page: "boarding", js: false,
    summary: "Boarding houses (SCH-7): each house, who it's for and what it's like, photographed as rooms and objects." },
  { id: "school-inspection", dir: `${K}/school-inspection`, minPlan: "starter", kits: ["school"], requires: ["inspection"], js: false,
    summary: "The inspection report (SCH-8): a link to the real ISI or Ofsted report and its date. Never a grade, a quote or a summary." },
];

/** Shared features a school never offers on this kit. */
export const refuses = ["gallery", "work", "seasonal", "photo-band", "vouchers", "team", "reviews", "page-links"];

/** The school's badge (header mark and footer seal): a top-level setting no feature lists. */
export const settings = ["crest"];

/** Checks this kit's settings in site.json (runs for every site; it returns early for other kits). */
export const check = checkSchool;

/** What this kit's browser scripts read from the page, only for the features that are on. @param {any} site */
export function pageData(site) {
  const on = (/** @type {string} */ id) => site.features.includes(id);
  return {
    school: site.business.name,
    place: [site.business.name, site.location.streetAddress, site.location.locality, site.location.postcode].filter(Boolean).join(", "),
    admissions: on("school-yearline") ? { entries: site.admissions.entries } : null,
    terms: on("school-term") ? { items: site.schoolTerms.items, words: site.schoolTerms.words, oneOffs: site.openDays?.items ?? [] } : null,
    coaches: on("school-coach") ? { routes: site.coaches.routes, home: site.coaches.home } : null,
  };
}
