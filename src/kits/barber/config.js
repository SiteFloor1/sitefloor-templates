// @ts-check
/**
 * Validation for the barber kit's own settings. Only the fade guide (barber-grade) has settings of its own; the rest of
 * a barber site is checked by the shared features. Returns early for other kits.
 */

/** @typedef {(path: string, msg: string) => void} Report */
const CUTS = ["skin", "taper"];

/** @param {any} site @param {Report} err */
export function checkBarber(site, err) {
  if (site.kit !== "barber") return;
  if (site.barberFilm !== undefined) checkFilm(site.barberFilm, err);
  if (site.fadeGuide === undefined) return;
  const g = site.fadeGuide;
  if (g === null || typeof g !== "object" || Array.isArray(g)) { err("fadeGuide", '{ "skin": { "service": "skin", "barbers": [] }, "taper": { … } }'); return; }
  for (const k of Object.keys(g)) if (!CUTS.includes(k)) err(`fadeGuide.${k}`, `unknown setting (one of ${CUTS.join(", ")})`);
  const services = new Set((Array.isArray(site.services) ? site.services : []).map((/** @type {any} */ s) => s?.id));
  const staff = new Set((Array.isArray(site.staff) ? site.staff : []).map((/** @type {any} */ s) => s?.name));
  for (const k of CUTS) {
    const c = g[k];
    if (!c || typeof c !== "object") { err(`fadeGuide.${k}`, "required: { service, barbers }"); continue; }
    if (!services.has(c.service)) err(`fadeGuide.${k}.service`, `"${c.service}" is not one of the shop's services`);
    if (!Array.isArray(c.barbers)) err(`fadeGuide.${k}.barbers`, "a list of barbers' names (may be empty)");
    else for (const [i, n] of c.barbers.entries()) if (!staff.has(n)) err(`fadeGuide.${k}.barbers[${i}]`, `"${n}" is not in staff`);
  }
}

/** @param {any} f @param {Report} err */
function checkFilm(f, err) {
  if (f === null || typeof f !== "object" || Array.isArray(f)) { err("barberFilm", '{ "src": "img/film.mp4", "width": 1080, "height": 1440, "alt": "…" }'); return; }
  for (const k of Object.keys(f)) if (!["src", "width", "height", "alt"].includes(k)) err(`barberFilm.${k}`, "unknown setting");
  if (typeof f.src !== "string" || !/^img\/[\w.-]+\.mp4$/.test(f.src)) err("barberFilm.src", "an .mp4 in img/");
  for (const k of ["width", "height"]) if (!Number.isInteger(f[k]) || f[k] < 200) err(`barberFilm.${k}`, "a whole number of pixels");
  if (typeof f.alt !== "string" || !f.alt.trim()) err("barberFilm.alt", "say what the film shows");
}
