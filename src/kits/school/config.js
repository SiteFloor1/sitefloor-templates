// @ts-check
/**
 * Validation for the school kit (independent prep and senior schools): the hero, admissions entry points and deadlines,
 * the terms and open mornings, fees as published, the inspection report, the coach routes, a day at the school and
 * the boarding houses. Every date, fee, deadline, route and word is the school's own; these checks only make sure it is
 * complete and can't mislead. Fees must say they include VAT; the inspection report must be a link to the real report;
 * a misspelt setting is refused rather than silently ignored. Admissions logic covers England and Wales only.
 */
import { ENTRY_POINTS } from "./lib/admissions.js";
import { buildNow } from "../../core/lib/build-day.js";

/** @typedef {(path: string, msg: string) => void} Report */
/** @typedef {((rel: string) => boolean)|undefined} Exists */
/** @param {any} v */
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
/** @param {any} v */
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
/** @param {any} v @param {number} lo @param {number} hi */
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const ID = /^[a-z0-9-]{1,40}$/;
const YMD = /^\d{4}-\d{2}-\d{2}$/;
const HHMM = /^([01]\d|2[0-3]):[0-5]\d$/;
const HTTPS = /^https:\/\/[^\s]+$/;
const PHOTO = ["src", "width", "height", "alt"];
const TERM_DATES = ["starts", "halfTermFrom", "halfTermTo", "exeatFrom", "exeatTo", "openMorning", "carols", "ends"];
const WORD_KINDS = ["starts", "halfTerm", "exeat", "openMorning", "carols", "ends"];
const YEAR_GROUPS = new Set(Object.values(ENTRY_POINTS));

/** @param {Report} err @param {string} path @param {any} v */
const text = (err, path, v) => { if (!isStr(v)) err(path, "required text is missing"); };
/** @param {any} o @param {string[]} keys @param {string} at @param {Report} err */
function onlyKeys(o, keys, at, err) {
  if (isObj(o)) for (const k of Object.keys(o)) if (!keys.includes(k)) err(`${at}.${k}`, `unknown setting; allowed: ${keys.join(", ")}`);
}
/** @param {Report} err @param {string} p @param {any} v */
function ymd(err, p, v) { if (!YMD.test(v ?? "") || Number.isNaN(Date.parse(`${v}T12:00:00Z`)) || new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) !== v) err(p, "a date, YYYY-MM-DD"); }
/** @param {Report} err @param {string} path @param {any} p @param {Exists} exists */
function photo(err, path, p, exists) {
  if (!isObj(p)) { err(path, "a photo: { src, width, height, alt }"); return; }
  onlyKeys(p, PHOTO, path, err);
  text(err, `${path}.alt`, p.alt);
  if (!isInt(p.width, 1, 10000) || !isInt(p.height, 1, 10000)) err(path, "width and height in pixels");
  if (!isStr(p.src)) err(`${path}.src`, "required");
  else if (exists && !exists(p.src)) err(`${path}.src`, `file not found: ${p.src}`);
}
/** @param {Report} err @param {string} path @param {any} v @param {number} lo @param {number} hi @param {string} what */
function list(err, path, v, lo, hi, what) {
  if (!Array.isArray(v) || v.length < lo || v.length > hi) { err(path, `${lo} to ${hi} ${what}`); return false; }
  return true;
}
/** @param {Report} err @param {string} path @param {any[]} items */
function ids(err, path, items) {
  const seen = new Set();
  items.forEach((x, i) => {
    if (!ID.test(x?.id ?? "")) err(`${path}[${i}].id`, "lowercase letters, numbers and dashes");
    else if (seen.has(x.id)) err(`${path}[${i}].id`, `"${x.id}" is used twice`);
    seen.add(x?.id);
  });
}
/** @param {Report} err @param {string} k @param {any} v */
function pageHead(err, k, v) {
  if (!isObj(v)) { err(k, "{ kicker, title, intro }"); return; }
  onlyKeys(v, ["kicker", "title", "intro"], k, err);
  text(err, `${k}.title`, v.title);
}

/** @param {any} site @param {Report} err @param {Exists} [exists] */
export function checkSchool(site, err, exists) {
  if (site.kit !== "school") return;
  const h = site.hero;
  if (isObj(h)) {
    onlyKeys(h, ["kicker", "title", "intro", "question", "photo", "caption"], "hero", err);
    photo(err, "hero.photo", h.photo, exists);
    if (h.question !== undefined) text(err, "hero.question", h.question);
    if (site.features?.includes("school-yearline")) text(err, "hero.question", h.question);
  }
  noDemoLeft(site, err);
  if (site.crest !== undefined) checkCrest(site.crest, err, exists);
  if (site.admissions !== undefined) checkAdmissions(site.admissions, err);
  if (site.schoolTerms !== undefined) checkTerms(site.schoolTerms, err);
  if (site.openDays !== undefined) checkOneOffs(site.openDays, err);
  if (site.visits !== undefined) { onlyKeys(site.visits, ["message", "note"], "visits", err); text(err, "visits.message", site.visits?.message); }
  if (site.fees !== undefined) checkFees(site.fees, err, exists);
  if (site.inspection !== undefined) checkInspection(site.inspection, err, site.mode === "demo");
  if (site.coaches !== undefined) checkCoaches(site.coaches, err);
  if (site.day !== undefined) checkDay(site.day, err, exists);
  if (site.houses !== undefined) checkHouses(site.houses, err, exists);
  for (const k of ["dayPage", "housesPage"]) if (site[k] !== undefined) pageHead(err, k, site[k]);
}

/** A client's site carries none of the Mercombe demo: its name, its example domain or its sample links.
 * @param {any} site @param {Report} err */
function noDemoLeft(site, err) {
  if (site.mode !== "demo" && /mercombe/i.test(JSON.stringify(site))) err("site", "the school's own content, with nothing left from the Mercombe demo (its name, mercombe.example or its sample links)");
}

/** The school's badge, photographed or drawn by the school: `mark` (small, header) and `seal` (large, footer). @param {any} c @param {Report} err @param {Exists} exists */
function checkCrest(c, err, exists) {
  if (!isObj(c)) { err("crest", "{ mark?, seal?, note? }"); return; }
  onlyKeys(c, ["mark", "seal", "note"], "crest", err);
  if (c.mark !== undefined) photo(err, "crest.mark", c.mark, exists);
  if (c.seal !== undefined) photo(err, "crest.seal", c.seal, exists);
  if (c.note !== undefined) text(err, "crest.note", c.note);
}

/** @param {any} a @param {Report} err */
function checkAdmissions(a, err) {
  if (!isObj(a)) { err("admissions", "{ jurisdiction, entries, note? }"); return; }
  onlyKeys(a, ["jurisdiction", "entries", "note"], "admissions", err);
  // The 1 September cut-off and the year groups are England and Wales only; Scotland and Northern Ireland differ.
  if (a.jurisdiction !== "england-wales") err("admissions.jurisdiction", "\"england-wales\": the admissions timeline uses the 1 September cut-off; Scotland and Northern Ireland are not supported yet");
  if (!list(err, "admissions.entries", a.entries, 1, 8, "entry points")) return;
  ids(err, "admissions.entries", a.entries);
  a.entries.forEach((/** @type {any} */ e, /** @type {number} */ i) => {
    const p = `admissions.entries[${i}]`;
    onlyKeys(e, ["id", "label", "yearGroup", "deadlines", "note"], p, err);
    text(err, `${p}.label`, e?.label);
    if (!YEAR_GROUPS.has(e?.yearGroup)) err(`${p}.yearGroup`, `one of the usual entry year groups: ${[...YEAR_GROUPS].join(", ")} (Nursery -1, Reception 0, Year 3, 7, 9, 12)`);
    if (e?.deadlines !== undefined && list(err, `${p}.deadlines`, e.deadlines, 0, 6, "deadlines")) {
      ids(err, `${p}.deadlines`, e.deadlines);
      e.deadlines.forEach((/** @type {any} */ d, /** @type {number} */ j) => {
        const q = `${p}.deadlines[${j}]`;
        onlyKeys(d, ["id", "label", "day", "month", "yearsBefore", "note"], q, err);
        text(err, `${q}.label`, d?.label);
        if (!isInt(d?.month, 1, 12) || !isInt(d?.day, 1, 31) || d.day > [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][d.month - 1] || (d.month === 2 && d.day === 29)) err(q, "a day and month that exist in every year (no 29 February)");
        if (!isInt(d?.yearsBefore, 0, 3)) err(`${q}.yearsBefore`, "0 (the year of entry) to 3 years before");
      });
    }
  });
  if (a.note !== undefined) text(err, "admissions.note", a.note);
}

/** @param {any} t @param {Report} err */
function checkTerms(t, err) {
  if (!isObj(t)) { err("schoolTerms", "{ items, words }"); return; }
  onlyKeys(t, ["items", "words"], "schoolTerms", err);
  if (list(err, "schoolTerms.items", t.items, 1, 6, "terms")) {
    ids(err, "schoolTerms.items", t.items);
    t.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
      const p = `schoolTerms.items[${i}]`;
      onlyKeys(x, ["id", "name", ...TERM_DATES], p, err);
      text(err, `${p}.name`, x?.name);
      for (const k of TERM_DATES) if (x?.[k] !== undefined || k === "starts" || k === "ends") ymd(err, `${p}.${k}`, x?.[k]);
      const dates = TERM_DATES.map((k) => x?.[k]).filter(Boolean);
      if (dates.some((d) => d < x?.starts || d > x?.ends)) err(p, "every date of a term falls between its start and its end");
      for (const [a, b] of [["halfTermFrom", "halfTermTo"], ["exeatFrom", "exeatTo"]]) {
        if ((x?.[a] === undefined) !== (x?.[b] === undefined)) err(p, `${a} and ${b} go together`);
        else if (x?.[a] && x[a] > x[b]) err(`${p}.${b}`, `on or after ${a}`);
      }
    });
  }
  if (!isObj(t.words)) { err("schoolTerms.words", "the school's word for each kind of date: { starts, ends, … } with { label, note? }"); return; }
  onlyKeys(t.words, WORD_KINDS, "schoolTerms.words", err);
  for (const k of ["starts", "ends"]) if (!isObj(t.words[k])) err(`schoolTerms.words.${k}`, "{ label, note? }");
  for (const [k, v] of Object.entries(t.words)) { onlyKeys(v, ["label", "note"], `schoolTerms.words.${k}`, err); text(err, `schoolTerms.words.${k}.label`, /** @type {any} */ (v)?.label); }
}

/** @param {any} o @param {Report} err */
function checkOneOffs(o, err) {
  if (!isObj(o)) { err("openDays", "{ items }"); return; }
  onlyKeys(o, ["items"], "openDays", err);
  if (!list(err, "openDays.items", o.items, 0, 12, "dates")) return;
  ids(err, "openDays.items", o.items);
  o.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    onlyKeys(x, ["id", "label", "date", "note"], `openDays.items[${i}]`, err);
    text(err, `openDays.items[${i}].label`, x?.label);
    ymd(err, `openDays.items[${i}].date`, x?.date);
  });
}

/** Fees exactly as the school publishes them, with VAT included and said so, and the day they were checked. @param {any} f @param {Report} err @param {Exists} exists */
function checkFees(f, err, exists) {
  if (!isObj(f)) { err("fees", "{ columns, rows, includesVat, vatNote, checked, extras?, bursaries?, photo? }"); return; }
  onlyKeys(f, ["columns", "rows", "includesVat", "vatNote", "checked", "extras", "bursaries", "photo"], "fees", err);
  if (f.includesVat !== true) err("fees.includesVat", "true: since 1 January 2025 independent school fees are shown including VAT (copy the school's own figures; the kit never works VAT out)");
  text(err, "fees.vatNote", f.vatNote);
  // The note says the fees include VAT; wording that says they don't contradicts includesVat.
  if (typeof f.vatNote === "string" && /exclu|\+\s*VAT|\b(plus|ex\.?)\s*VAT|before VAT|VAT (is )?(extra|on top|added)/i.test(f.vatNote.replace(/[-‐‑–]/g, " "))) err("fees.vatNote", "wording that the fees include VAT (published fees include it since January 2025), not \"excluding VAT\" or \"+ VAT\"");
  notAhead(err, "fees.checked", f.checked);
  if (list(err, "fees.columns", f.columns, 1, 4, "columns (e.g. Day, Weekly boarding, Full boarding)")) f.columns.forEach((/** @type {any} */ c, /** @type {number} */ i) => text(err, `fees.columns[${i}]`, c));
  if (list(err, "fees.rows", f.rows, 1, 16, "rows")) f.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    onlyKeys(r, ["label", "fees"], `fees.rows[${i}]`, err);
    text(err, `fees.rows[${i}].label`, r?.label);
    if (!Array.isArray(r?.fees) || r.fees.length !== (f.columns?.length ?? 0)) err(`fees.rows[${i}].fees`, "one entry per column (\"\" where the school doesn't offer it)");
    else r.fees.forEach((/** @type {any} */ v, /** @type {number} */ j) => { if (v !== "" && !/^£\d{1,3}(,\d{3})*(\.\d{2})?$/.test(v)) err(`fees.rows[${i}].fees[${j}]`, "a sum as the school writes it, e.g. \"£9,720\", or \"\""); });
  });
  if (f.extras !== undefined && list(err, "fees.extras", f.extras, 0, 16, "extras")) f.extras.forEach((/** @type {any} */ x, /** @type {number} */ i) => text(err, `fees.extras[${i}]`, x));
  if (f.bursaries !== undefined) {
    // Bursary and scholarship terms are never written by us: the school's own words and a link to its policy.
    onlyKeys(f.bursaries, ["text", "url"], "fees.bursaries", err);
    text(err, "fees.bursaries.text", f.bursaries?.text);
    if (!HTTPS.test(f.bursaries?.url ?? "")) err("fees.bursaries.url", "a link to the school's own bursary and scholarship policy");
  }
  if (f.photo !== undefined) photo(err, "fees.photo", f.photo, exists);
}

/** The inspection report: a link to the school's own report page and its date. No grade, quote or paraphrase is ever
 * stored. A client links the school's page on isi.net (`/school/<name>-<number>`) or its Ofsted provider page or report
 * file, never the inspectorate's home, search or about pages; a demo, having no real report, may point at ISI's list of
 * schools. @param {any} r @param {Report} err @param {boolean} demo */
function checkInspection(r, err, demo) {
  if (!isObj(r)) { err("inspection", "{ body, url, published, checked }"); return; }
  onlyKeys(r, ["body", "url", "published", "checked"], "inspection", err);
  if (!["ISI", "Ofsted"].includes(r.body)) err("inspection.body", "\"ISI\" or \"Ofsted\"");
  if (!reportPage(r.body, r.url, demo)) {
    err("inspection.url", r.body === "ISI"
      ? "the school's own report page on isi.net, https://www.isi.net/school/<school-name>-<number>"
      : "the school's own page on reports.ofsted.gov.uk (/provider/…) or its report on files.ofsted.gov.uk");
  }
  notAhead(err, "inspection.published", r.published);
  notAhead(err, "inspection.checked", r.checked);
}

/** @param {string} body @param {unknown} url @param {boolean} demo */
export function reportPage(body, url, demo) {
  if (typeof url !== "string") return false;
  /** @type {URL} */ let u;
  try { u = new URL(url); } catch { return false; }
  if (u.protocol !== "https:" || u.username || u.password || u.port) return false;
  if (body === "ISI") {
    if (!/^(www\.)?isi\.net$/.test(u.hostname)) return false;
    return /^\/school\/[a-z0-9]+(-[a-z0-9]+)*-\d+\/?$/.test(u.pathname) || (demo && /^\/schools?\/?$/.test(u.pathname));
  }
  if (u.hostname === "reports.ofsted.gov.uk") return /^\/provider\/\d+\/\d+/.test(u.pathname);
  return u.hostname === "files.ofsted.gov.uk" && /^\/v1\/file\/\d+/.test(u.pathname);
}

/** A date the school has already reached: a fee checked or a report published "in the future" is a typo or a guess.
 * @param {Report} err @param {string} at @param {unknown} v */
function notAhead(err, at, v) {
  ymd(err, at, v);
  if (typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v) && v > new Date(buildNow()).toISOString().slice(0, 10)) err(at, "a date on or before today, not one still to come");
}

/** @param {any} c @param {Report} err */
function checkCoaches(c, err) {
  if (!isObj(c)) { err("coaches", "{ checked, home, routes, message }"); return; }
  onlyKeys(c, ["checked", "home", "routes", "message", "intro"], "coaches", err);
  notAhead(err, "coaches.checked", c.checked);
  if (!HHMM.test(c.home ?? "")) err("coaches.home", "the time the coaches reach home towns, HH:MM");
  text(err, "coaches.message", c.message);
  if (!list(err, "coaches.routes", c.routes, 1, 20, "routes")) return;
  c.routes.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    const p = `coaches.routes[${i}]`;
    onlyKeys(r, ["town", "stops", "arrive", "fare"], p, err);
    text(err, `${p}.town`, r?.town);
    if (!HHMM.test(r?.arrive ?? "")) err(`${p}.arrive`, "arrival at school, HH:MM");
    if (r?.fare !== undefined && !/^£\d{1,3}(,\d{3})*(\.\d{2})?$/.test(r.fare)) err(`${p}.fare`, "the termly fare as the school writes it, e.g. \"£540\"");
    if (list(err, `${p}.stops`, r?.stops, 1, 12, "stops")) r.stops.forEach((/** @type {any} */ s, /** @type {number} */ j) => {
      onlyKeys(s, ["name", "time"], `${p}.stops[${j}]`, err);
      text(err, `${p}.stops[${j}].name`, s?.name);
      if (!HHMM.test(s?.time ?? "")) err(`${p}.stops[${j}].time`, "HH:MM");
      else if (j > 0 && s.time <= r.stops[j - 1].time) err(`${p}.stops[${j}].time`, "later than the stop before");
    });
    if (HHMM.test(r?.arrive ?? "") && r.stops?.length && r.arrive <= r.stops.at(-1).time) err(`${p}.arrive`, "after the last stop");
  });
}

/** @param {any} d @param {Report} err @param {Exists} exists */
function checkDay(d, err, exists) {
  if (!isObj(d)) { err("day", "{ groups, photo? }"); return; }
  onlyKeys(d, ["groups", "photo"], "day", err);
  if (d.photo !== undefined) photo(err, "day.photo", d.photo, exists);
  if (!list(err, "day.groups", d.groups, 1, 4, "groups (e.g. Day, Weekly, Full boarding)")) return;
  ids(err, "day.groups", d.groups);
  d.groups.forEach((/** @type {any} */ g, /** @type {number} */ i) => {
    onlyKeys(g, ["id", "name", "rows"], `day.groups[${i}]`, err);
    text(err, `day.groups[${i}].name`, g?.name);
    if (list(err, `day.groups[${i}].rows`, g?.rows, 2, 20, "rows")) g.rows.forEach((/** @type {any} */ r, /** @type {number} */ j) => {
      onlyKeys(r, ["when", "what"], `day.groups[${i}].rows[${j}]`, err);
      text(err, `day.groups[${i}].rows[${j}].when`, r?.when); text(err, `day.groups[${i}].rows[${j}].what`, r?.what);
    });
  });
}

/** @param {any} h @param {Report} err @param {Exists} exists */
function checkHouses(h, err, exists) {
  if (!isObj(h)) { err("houses", "{ items, intro? }"); return; }
  onlyKeys(h, ["items", "intro"], "houses", err);
  if (!list(err, "houses.items", h.items, 1, 12, "houses")) return;
  ids(err, "houses.items", h.items);
  h.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    const p = `houses.items[${i}]`;
    onlyKeys(x, ["id", "name", "who", "text", "photo"], p, err);
    text(err, `${p}.name`, x?.name); text(err, `${p}.who`, x?.who); text(err, `${p}.text`, x?.text);
    if (x?.photo !== undefined) photo(err, `${p}.photo`, x.photo, exists);
  });
}
