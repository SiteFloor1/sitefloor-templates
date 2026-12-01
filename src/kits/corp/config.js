// @ts-check
/**
 * Validation for the corporate B2B kit. Every certificate, lead time, vacancy, case study, figure and claim is the
 * firm's own; these checks keep them whole and honest:
 * - the company's legal details (name, number, where registered, registered office) are on every corp site;
 * - a certificate needs its number, the body that issued it, an expiry date and a link to check it;
 * - live cells and vacancies come from the firm's own sheet on a client (a demo simulates them);
 * - demo samples (case studies, a sample first-article report, sample vacancies, zero numbers) never reach a client:
 *   the build fails;
 * - a client's case study needs the customer's written permission (who gave it and when);
 * - photo labels and dimensions on a client's photograph need that photograph to be of the client's own part;
 * - sustainability claims follow the CMA Green Claims Code: each has dated evidence, and an absolute claim ("carbon
 *   neutral", "net zero", "green"…) also names who verified it, how and when.
 */
import { isYmd, absoluteTerms, knownZone } from "./lib/corp.js";
import { inUk } from "./lib/uk-map.js";

/** @typedef {(path: string, msg: string) => void} Report */
/** @typedef {((rel: string) => boolean)|undefined} Exists */
/** @param {any} v */
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
/** @param {any} v */
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
const ID = /^[a-z0-9-]{1,40}$/;
const HTTPS = /^https:\/\/[^\s]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SHEET = /^https:\/\/docs\.google\.com\/spreadsheets\/[^\s]+output=csv[^\s]*$/;
const ZEROS = /^0+$/;

/** @param {Report} err @param {string} path @param {any} v */
function text(err, path, v) { if (!isStr(v)) err(path, "required text is missing"); }
/** @param {any} o @param {string[]} keys @param {string} at @param {Report} err */
function onlyKeys(o, keys, at, err) {
  if (isObj(o)) for (const k of Object.keys(o)) if (!keys.includes(k)) err(`${at}.${k}`, `unknown setting; allowed: ${keys.join(", ")}`);
}
/** @param {Report} err @param {string} path @param {any} v @param {string} what @returns {v is any[]} */
function list(err, path, v, what) {
  if (Array.isArray(v) && v.length) return true;
  err(path, `at least one ${what}`);
  return false;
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
/** @param {Report} err @param {string} path @param {any} o @param {string[]} keys @returns {boolean} */
function block(err, path, o, keys) {
  if (!isObj(o)) { err(path, `{ ${["title", "intro", ...keys].join(", ")} }`); return false; }
  onlyKeys(o, ["title", "intro", ...keys], path, err);
  text(err, `${path}.title`, o.title);
  if (o.intro !== undefined) text(err, `${path}.intro`, o.intro);
  return true;
}
/** @param {Report} err @param {string} path @param {any} p @param {Exists} exists */
function photo(err, path, p, exists) {
  if (!isObj(p)) { err(path, "a photo: { src, width, height, alt, focus? }"); return; }
  onlyKeys(p, ["src", "width", "height", "alt", "focus"], path, err);
  text(err, `${path}.alt`, p.alt);
  if (!Number.isInteger(p.width) || !Number.isInteger(p.height)) err(path, "width and height in pixels");
  if (p.focus !== undefined && !/^\d{1,3}% \d{1,3}%$/.test(p.focus)) err(`${path}.focus`, 'where the subject sits, e.g. "50% 30%"');
  if (!isStr(p.src) || !/^img\/[\w./-]+\.(webp|jpe?g|png)$/.test(p.src)) err(`${path}.src`, "a file in img/ (webp, jpg or png)");
  else if (exists && !exists(p.src)) err(`${path}.src`, `file not found: ${p.src}`);
}

/** @param {any} site @param {Report} err @param {Exists} [exists] */
export function checkCorp(site, err, exists) {
  if (site.kit !== "corp") return;
  const demo = site.mode === "demo";
  const features = /** @type {string[]} */ (Array.isArray(site.features) ? site.features : []);
  const on = (/** @type {string} */ id) => features.includes(id);
  checkCompany(site.company, demo, err);
  const people = checkContacts(site.contacts, err);
  const pids = people.map((p) => p?.id);
  const subjects = isObj(site.contacts) && Array.isArray(site.contacts.subjects) ? site.contacts.subjects.map((/** @type {any} */ s) => s?.id) : [];
  /** @type {[string, (v: any) => void][]} */
  const blocks = [
    ["titleblock", (v) => checkTitleblock(v, demo, err, exists)], ["leadTimes", (v) => checkLeadTimes(v, demo, err)],
    ["scope", (v) => checkServices(v, err)], ["certificates", (v) => checkCertificates(v, demo, err)],
    ["industries", (v) => checkIndustries(v, err, exists, on("corp-industry-pages") ? { certs: site.certificates?.items ?? [], cases: site.cases?.items ?? [] } : null)], ["quote", (v) => checkQuote(v, subjects, err)],
    ["careers", (v) => checkCareers(v, demo, err)], ["visiting", (v) => checkVisiting(v, pids, err)],
    ["capability", (v) => checkCapability(v, err)], ["cases", (v) => checkCases(v, demo, err, exists)],
    ["fai", (v) => checkFai(v, demo, err, exists)], ["offices", (v) => checkOffices(v, err)],
    ["sustainability", (v) => checkSustainability(v, demo, err)], ["press", (v) => checkPress(v, pids, err, exists)], ["floorPhoto", (v) => checkFloorPhoto(v, err, exists)],
  ];
  for (const [key, fn] of blocks) if (site[key] !== undefined) fn(site[key]);
  if (!demo) sampleWords(site, err);
  if (on("corp-quote-block") && !on("corp-quote")) err("features", "corp-quote-block needs corp-quote (the questions it asks)");
}

/** The company's legal details: the law asks a company to show them on its website. @param {any} c @param {boolean} demo @param {Report} err */
function checkCompany(c, demo, err) {
  if (!isObj(c)) { err("company", "{ legalName, number, registeredIn, registeredOffice }: a company's website must show them"); return; }
  onlyKeys(c, ["legalName", "number", "registeredIn", "registeredOffice"], "company", err);
  text(err, "company.legalName", c.legalName);
  text(err, "company.registeredOffice", c.registeredOffice);
  if (!["England and Wales", "Scotland", "Northern Ireland"].includes(c.registeredIn)) err("company.registeredIn", '"England and Wales", "Scotland" or "Northern Ireland", as Companies House shows it');
  if (!/^([0-9]{8}|[A-Z]{2}[0-9]{6})$/.test(c.number ?? "")) err("company.number", "the eight-character company number from Companies House");
  else if (!demo && ZEROS.test(c.number)) err("company.number", "00000000 is the demo's; use the firm's own number");
}

/** @param {any} c @param {Report} err @returns {any[]} */
function checkContacts(c, err) {
  if (c === undefined) return [];
  if (!block(err, "contacts", c, ["people", "subjects"])) return [];
  const people = list(err, "contacts.people", c.people, "person: { id, name, role, email, phone? }") ? c.people : [];
  ids(err, "contacts.people", people);
  people.forEach((/** @type {any} */ p, /** @type {number} */ i) => {
    const at = `contacts.people[${i}]`;
    onlyKeys(p, ["id", "name", "role", "email", "phone"], at, err);
    text(err, `${at}.name`, p?.name);
    text(err, `${at}.role`, p?.role);
    if (!EMAIL.test(p?.email ?? "")) err(`${at}.email`, "their email address");
    if (p?.phone !== undefined && !/^\+?[0-9 ]{9,16}$/.test(p.phone)) err(`${at}.phone`, "their direct line, e.g. +44 121 496 0418");
  });
  const pids = people.map((/** @type {any} */ p) => p?.id);
  if (list(err, "contacts.subjects", c.subjects, "subject: { id, name, lead }")) {
    ids(err, "contacts.subjects", c.subjects);
    c.subjects.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
      onlyKeys(s, ["id", "name", "lead"], `contacts.subjects[${i}]`, err);
      text(err, `contacts.subjects[${i}].name`, s?.name);
      if (!pids.includes(s?.lead)) err(`contacts.subjects[${i}].lead`, "the id of the person in contacts.people who handles it");
    });
  }
  return people;
}

/** @param {any} t @param {boolean} demo @param {Report} err @param {Exists} exists */
function checkTitleblock(t, demo, err, exists) {
  if (!isObj(t)) { err("titleblock", "{ title, photo, cells, labels?, ownPart? }"); return; }
  onlyKeys(t, ["title", "photo", "cells", "labels", "ownPart", "quoteLabel", "measure"], "titleblock", err);
  text(err, "titleblock.title", t.title);
  photo(err, "titleblock.photo", t.photo, exists);
  if (list(err, "titleblock.cells", t.cells, "cell: { label, value }")) t.cells.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    onlyKeys(c, ["label", "value"], `titleblock.cells[${i}]`, err);
    text(err, `titleblock.cells[${i}].label`, c?.label);
    text(err, `titleblock.cells[${i}].value`, c?.value);
  });
  if (t.cells?.length > 8) err("titleblock.cells", "at most 8 cells (the block must fit beside the photograph)");
  if (t.quoteLabel !== undefined) text(err, "titleblock.quoteLabel", t.quoteLabel);
  if (t.ownPart !== undefined && typeof t.ownPart !== "boolean") err("titleblock.ownPart", "true when the photograph is of the firm's own part");
  if (t.labels !== undefined) {
    if (!Array.isArray(t.labels) || t.labels.length > 3) err("titleblock.labels", "up to three labels on the photograph: [{ text, x, y }]");
    else t.labels.forEach((/** @type {any} */ l, /** @type {number} */ i) => {
      onlyKeys(l, ["text", "x", "y"], `titleblock.labels[${i}]`, err);
      text(err, `titleblock.labels[${i}].text`, l?.text);
      if (!Number.isInteger(l?.x) || l.x < 0 || l.x > 100 || !Number.isInteger(l?.y) || l.y < 0 || l.y > 100) err(`titleblock.labels[${i}]`, "x and y: where on the photograph, 0 to 100 (%)");
    });
    // Labels and dimensions on a photograph are copied from that part's drawing; on a client the photo must be theirs.
    if (!demo && t.labels.length && t.ownPart !== true) err("titleblock.ownPart", "photo labels need the firm's own part: set ownPart to true only when the photograph is of that part and the labels come from its drawing");
  }
  if (t.measure !== undefined) {
    if (!Array.isArray(t.measure) || !t.measure.length || t.measure.length > 5) err("titleblock.measure", "one to five points on the photograph: [{ x, y, dim, tol, how }]");
    else t.measure.forEach((/** @type {any} */ m, /** @type {number} */ i) => {
      const at = `titleblock.measure[${i}]`;
      onlyKeys(m, ["x", "y", "dim", "tol", "how"], at, err);
      for (const k of ["dim", "tol", "how"]) text(err, `${at}.${k}`, m?.[k]);
      if (!Number.isInteger(m?.x) || m.x < 0 || m.x > 100 || !Number.isInteger(m?.y) || m.y < 0 || m.y > 100) err(at, "x and y: where on the photograph, 0 to 100 (%)");
    });
    if (t.ownPart !== true) err("titleblock.ownPart", "tap to measure needs the firm's own part: the photograph is of that part and every figure comes from its drawing");
  }
}

/** @param {any} l @param {boolean} demo @param {Report} err */
function checkLeadTimes(l, demo, err) {
  if (!isObj(l)) { err("leadTimes", '{ source: "sheet", csvUrl, cells, staleAfterDays? }'); return; }
  onlyKeys(l, ["source", "csvUrl", "cells", "staleAfterDays"], "leadTimes", err);
  if (l.source === "simulated") {
    if (!demo) err("leadTimes.source", 'only a demo simulates lead times; a client reads its own sheet ("sheet")');
  } else if (l.source === "sheet") {
    if (!SHEET.test(l.csvUrl ?? "")) err("leadTimes.csvUrl", "the sheet published as CSV (File → Share → Publish to web → CSV), columns key, value, updated");
  } else err("leadTimes.source", '"sheet" (or "simulated" on a demo)');
  if (l.staleAfterDays !== undefined && (!Number.isInteger(l.staleAfterDays) || l.staleAfterDays < 1 || l.staleAfterDays > 31)) err("leadTimes.staleAfterDays", "after how many days a figure shows as old, 1 to 31 (7 if left out)");
  if (list(err, "leadTimes.cells", l.cells, "cell: { key, label }")) {
    const seen = new Set();
    l.cells.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      const at = `leadTimes.cells[${i}]`;
      onlyKeys(c, ["key", "label", "sample"], at, err);
      if (!ID.test(c?.key ?? "") || seen.has(c.key)) err(`${at}.key`, "the row's key in the sheet, once each (e.g. prototype)");
      seen.add(c?.key);
      text(err, `${at}.label`, c?.label);
      if (c?.sample !== undefined) {
        if (!demo) err(`${at}.sample`, "demo only: a client's figures come from its sheet");
        else if (!isObj(c.sample) || !isStr(c.sample.value) || !Number.isInteger(c.sample.daysAgo) || c.sample.daysAgo < 0) err(`${at}.sample`, "{ value, daysAgo }: the demo's figure and how many days ago it was updated");
      }
    });
    if (l.cells.length > 4) err("leadTimes.cells", "at most 4 live cells");
  }
}

/** @param {any} s @param {Report} err */
function checkServices(s, err) {
  if (!block(err, "scope", s, ["items"])) return;
  if (!list(err, "scope.items", s.items, "service: { id, name, line, limits }")) return;
  ids(err, "scope.items", s.items);
  s.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    onlyKeys(x, ["id", "name", "line", "limits"], `scope.items[${i}]`, err);
    text(err, `scope.items[${i}].name`, x?.name);
    text(err, `scope.items[${i}].line`, x?.line);
    text(err, `scope.items[${i}].limits`, x?.limits);
  });
}

/** @param {any} c @param {boolean} demo @param {Report} err */
function checkCertificates(c, demo, err) {
  if (!block(err, "certificates", c, ["items"])) return;
  if (!list(err, "certificates.items", c.items, "certificate: { standard, scope, number, body, expires, checkUrl }")) return;
  c.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    const at = `certificates.items[${i}]`;
    onlyKeys(x, ["standard", "scope", "number", "body", "expires", "checkUrl"], at, err);
    text(err, `${at}.standard`, x?.standard);
    text(err, `${at}.scope`, x?.scope);
    text(err, `${at}.number`, x?.number);
    text(err, `${at}.body`, x?.body);
    const digits = String(x?.number ?? "").replace(/\D/g, "");
    if (!demo && digits && ZEROS.test(digits)) err(`${at}.number`, "the certificate's own number (all zeros is the demo's)");
    if (!isYmd(x?.expires)) err(`${at}.expires`, "the expiry date on the certificate, YYYY-MM-DD (it leaves the page after that day)");
    if (!HTTPS.test(x?.checkUrl ?? "")) err(`${at}.checkUrl`, "where it can be checked: UKAS CertCheck or the body's register (https)");
  });
}

/** Page names the corp kit already uses: an industry's page can't take one. */
const KIT_PAGES = ["index", "quote", "careers", "visiting", "capability", "cases", "sustainability", "press", "privacy", "404"];

/** @param {any} s @param {Report} err @param {Exists} exists @param {{ certs: any[], cases: any[] } | null} pages */
function checkIndustries(s, err, exists, pages) {
  if (!block(err, "industries", s, ["items"])) return;
  if (!list(err, "industries.items", s.items, "industry: { id, name, line, photo }")) return;
  ids(err, "industries.items", s.items);
  const srcs = new Set();
  s.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    onlyKeys(x, ["id", "name", "line", "photo", "page"], `industries.items[${i}]`, err);
    if (KIT_PAGES.includes(x?.id)) err(`industries.items[${i}].id`, `"${x.id}" is already a page name`);
    if (pages) industryPage(x?.page, `industries.items[${i}].page`, pages, err);
    text(err, `industries.items[${i}].name`, x?.name);
    text(err, `industries.items[${i}].line`, x?.line);
    photo(err, `industries.items[${i}].photo`, x?.photo, exists);
    if (srcs.has(x?.photo?.src)) err(`industries.items[${i}].photo.src`, "each industry has its own photograph");
    srcs.add(x?.photo?.src);
  });
}

/** @param {any} q @param {string[]} subjects @param {Report} err */
function checkQuote(q, subjects, err) {
  if (!block(err, "quote", q, ["to", "services"])) return;
  if (!subjects.includes(q.to)) err("quote.to", "the id of the subject in contacts.subjects that quotes go to");
  if (!list(err, "quote.services", q.services, "service: { id, name, asks }")) return;
  ids(err, "quote.services", q.services);
  q.services.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    onlyKeys(s, ["id", "name", "asks"], `quote.services[${i}]`, err);
    text(err, `quote.services[${i}].name`, s?.name);
    if (!Array.isArray(s?.asks) || !s.asks.length || s.asks.length > 6 || !s.asks.every(isStr)) err(`quote.services[${i}].asks`, "one to six questions a buyer answers for this service");
  });
}

/** @param {any} c @param {boolean} demo @param {Report} err */
function checkCareers(c, demo, err) {
  if (!block(err, "careers", c, ["source", "csvUrl", "items", "apply"])) return;
  if (!EMAIL.test(c.apply ?? "")) err("careers.apply", "the email applications go to");
  if (c.source === "sheet") {
    if (!SHEET.test(c.csvUrl ?? "")) err("careers.csvUrl", "the vacancies sheet published as CSV: id, title, type, place, closes, line, salary");
    if (c.items !== undefined) err("careers.items", "vacancies come from the sheet on a client");
  } else if (c.source === "sample") {
    if (!demo) err("careers.source", 'sample vacancies are demo only; a client reads its own sheet ("sheet")');
    if (list(err, "careers.items", c.items, "vacancy")) c.items.forEach((/** @type {any} */ j, /** @type {number} */ i) => {
      const at = `careers.items[${i}]`;
      onlyKeys(j, ["id", "title", "type", "place", "closesInDays", "line", "salary"], at, err);
      for (const k of ["id", "title", "type", "place", "line"]) text(err, `${at}.${k}`, j?.[k]);
      if (!Number.isInteger(j?.closesInDays) || j.closesInDays < 1) err(`${at}.closesInDays`, "days from today the sample closes (worked out on the day)");
      if (j?.salary !== undefined) text(err, `${at}.salary`, j.salary);
    });
  } else err("careers.source", '"sheet" (or "sample" on a demo)');
}

/** @param {any} v @param {string[]} pids @param {Report} err */
function checkVisiting(v, pids, err) {
  if (!block(err, "visiting", v, ["arrive", "rules", "contact"])) return;
  if (list(err, "visiting.arrive", v.arrive, "line: { label, text }")) v.arrive.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
    onlyKeys(a, ["label", "text"], `visiting.arrive[${i}]`, err);
    text(err, `visiting.arrive[${i}].label`, a?.label);
    text(err, `visiting.arrive[${i}].text`, a?.text);
  });
  if (!Array.isArray(v.rules) || !v.rules.length || !v.rules.every(isStr)) err("visiting.rules", "the site's rules for visitors, one line each");
  if (!pids.includes(v.contact)) err("visiting.contact", "the id of the person in contacts.people who hosts visits");
}

/** @param {any} c @param {Report} err */
function checkCapability(c, err) {
  if (!block(err, "capability", c, ["groups"])) return;
  if (list(err, "capability.groups", c.groups, "group: { name, items }")) c.groups.forEach((/** @type {any} */ g, /** @type {number} */ i) => {
    onlyKeys(g, ["name", "items"], `capability.groups[${i}]`, err);
    text(err, `capability.groups[${i}].name`, g?.name);
    if (list(err, `capability.groups[${i}].items`, g?.items, "item: { name, spec }")) g.items.forEach((/** @type {any} */ x, /** @type {number} */ k) => {
      onlyKeys(x, ["name", "spec", "count"], `capability.groups[${i}].items[${k}]`, err);
      text(err, `capability.groups[${i}].items[${k}].name`, x?.name);
      text(err, `capability.groups[${i}].items[${k}].spec`, x?.spec);
      if (x?.count !== undefined && (!Number.isInteger(x.count) || x.count < 1)) err(`capability.groups[${i}].items[${k}].count`, "how many, a whole number");
    });
  });
}

/** @param {any} c @param {boolean} demo @param {Report} err @param {Exists} exists */
function checkCases(c, demo, err, exists) {
  if (!block(err, "cases", c, ["items"])) return;
  if (!list(err, "cases.items", c.items, "case study")) return;
  ids(err, "cases.items", c.items);
  c.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    const at = `cases.items[${i}]`;
    onlyKeys(x, ["id", "title", "sector", "line", "result", "photo", "sample", "permission"], at, err);
    for (const k of ["title", "sector", "line", "result"]) text(err, `${at}.${k}`, x?.[k]);
    if (x?.photo !== undefined) photo(err, `${at}.photo`, x.photo, exists);
    if (x?.sample !== undefined) {
      if (!demo) err(`${at}.sample`, "sample case studies are demo only: a client shows only its own, with permission");
      else if (x.sample !== true) err(`${at}.sample`, "true on a demo's sample");
    } else if (!isObj(x?.permission) || !isStr(x.permission.by) || !isYmd(x.permission.date)) err(`${at}.permission`, "the customer's written permission: { by: who gave it, date: YYYY-MM-DD }");
    if (demo && x?.sample !== true) err(`${at}.sample`, "a demo's case studies are samples (sample: true)");
  });
}

/** @param {any} f @param {boolean} demo @param {Report} err @param {Exists} exists */
function checkFai(f, demo, err, exists) {
  if (!block(err, "fai", f, ["photo", "part", "rows", "note", "sample"])) return;
  photo(err, "fai.photo", f.photo, exists);
  if (!isObj(f.part)) err("fai.part", "{ name, number, rev, material }");
  else {
    onlyKeys(f.part, ["name", "number", "rev", "material"], "fai.part", err);
    for (const k of ["name", "number", "rev", "material"]) text(err, `fai.part.${k}`, f.part[k]);
  }
  if (list(err, "fai.rows", f.rows, "row: { feature, nominal, tol, measured, result }")) f.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    onlyKeys(r, ["feature", "nominal", "tol", "measured", "result"], `fai.rows[${i}]`, err);
    for (const k of ["feature", "nominal", "tol", "measured"]) text(err, `fai.rows[${i}].${k}`, r?.[k]);
    if (!["Pass", "Fail"].includes(r?.result)) err(`fai.rows[${i}].result`, '"Pass" or "Fail", as the report gives it');
  });
  text(err, "fai.note", f.note);
  if (f.sample !== undefined && !demo) err("fai.sample", "the sample report is demo only: a client shows its own redacted report");
  if (demo && f.sample !== true) err("fai.sample", "a demo's report is a sample (sample: true)");
}

/** @param {any} o @param {Report} err */
function checkOffices(o, err) {
  if (!block(err, "offices", o, ["items"])) return;
  if (!list(err, "offices.items", o.items, "office: { id, name, line, tz }")) return;
  if (o.items.length < 2) err("offices.items", "offices with local time are for two or more sites; one site's time is in the title block and its address and hours in the visit section");
  ids(err, "offices.items", o.items);
  o.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    const at = `offices.items[${i}]`;
    onlyKeys(x, ["id", "name", "line", "tz", "hours", "lat", "lon"], at, err);
    if (typeof x?.lat !== "number" || typeof x?.lon !== "number" || !inUk(x.lat, x.lon)) err(`${at}`, "lat and lon: where the site is, as decimal degrees in the UK (e.g. 52.31, -1.94)");
    text(err, `${at}.name`, x?.name);
    text(err, `${at}.line`, x?.line);
    if (!knownZone(x?.tz)) err(`${at}.tz`, 'the office\'s time zone, e.g. "Europe/London"');
    if (x?.hours !== undefined) text(err, `${at}.hours`, x.hours);
  });
}

/** CMA Green Claims Code: specific, evidenced, dated; an absolute claim is also verified. @param {any} s @param {boolean} demo @param {Report} err */
function checkSustainability(s, demo, err) {
  if (!block(err, "sustainability", s, ["claims", "sample"])) return;
  if (s.sample !== undefined && !demo) err("sustainability.sample", "the sample claims are demo only: a client shows its own, with its own evidence");
  if (demo && s.sample !== true) err("sustainability.sample", "a demo's claims are samples (sample: true)");
  if (!list(err, "sustainability.claims", s.claims, "claim: { claim, evidence: { title, url }, date }")) return;
  s.claims.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    const at = `sustainability.claims[${i}]`;
    onlyKeys(c, ["claim", "evidence", "date", "verification"], at, err);
    text(err, `${at}.claim`, c?.claim);
    if (!isObj(c?.evidence) || !isStr(c.evidence.title) || !HTTPS.test(c.evidence.url ?? "")) err(`${at}.evidence`, "the evidence it rests on: { title, url (https) }");
    if (!isYmd(c?.date)) err(`${at}.date`, "when the figure was measured or the claim checked, YYYY-MM-DD");
    const abs = absoluteTerms(c?.claim);
    if (abs.length && !(isObj(c?.verification) && isStr(c.verification.by) && isStr(c.verification.method) && isYmd(c.verification.date)))
      err(`${at}.verification`, `"${abs.join('", "')}" is an absolute claim: name who verified it, how and when ({ by, method, date }), or say something specific instead`);
  });
}

/** @param {any} p @param {string[]} pids @param {Report} err @param {Exists} exists */
function checkPress(p, pids, err, exists) {
  if (!block(err, "press", p, ["contact", "boilerplate", "assets"])) return;
  if (!pids.includes(p.contact)) err("press.contact", "the id of the person in contacts.people who answers the press");
  text(err, "press.boilerplate", p.boilerplate);
  if (list(err, "press.assets", p.assets, "asset: { label, src, note }")) p.assets.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
    const at = `press.assets[${i}]`;
    onlyKeys(a, ["label", "src", "note"], at, err);
    text(err, `${at}.label`, a?.label);
    text(err, `${at}.note`, a?.note);
    if (!isStr(a?.src) || !/^img\/[\w./-]+\.(webp|jpe?g|png|svg)$/.test(a.src)) err(`${at}.src`, "a file in img/");
    else if (exists && !exists(a.src)) err(`${at}.src`, `file not found: ${a.src}`);
  });
}

/** @param {any} f @param {Report} err @param {Exists} exists */
function checkFloorPhoto(f, err, exists) {
  if (!isObj(f)) { err("floorPhoto", "{ photo, caption }"); return; }
  onlyKeys(f, ["photo", "caption"], "floorPhoto", err);
  photo(err, "floorPhoto.photo", f.photo, exists);
  text(err, "floorPhoto.caption", f.caption);
}

/** Words the demo uses to mark its samples; on a client they mean demo text was copied in. */
const SAMPLE_WORDS = /\(sample\)|sample figure|sample report|sample claim|on this demo/i;
const KIT_KEYS = ["titleblock", "leadTimes", "scope", "contacts", "certificates", "industries", "quote", "careers", "visiting", "capability", "cases", "fai", "offices", "sustainability", "press", "floorPhoto"];

/** Refuses demo sample wording anywhere in a client's corp settings. @param {any} site @param {Report} err */
function sampleWords(site, err) {
  /** @param {any} v @param {string} at */
  const walk = (v, at) => {
    if (typeof v === "string") { if (SAMPLE_WORDS.test(v)) err(at, "demo sample wording: a client's text is its own"); }
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${at}[${i}]`));
    else if (isObj(v)) for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`);
  };
  for (const k of KIT_KEYS) if (site[k] !== undefined) walk(site[k], k);
}

/** An industry's own page (corp-industry-pages). @param {any} p @param {string} at @param {{ certs: any[], cases: any[] }} ctx @param {Report} err */
function industryPage(p, at, ctx, err) {
  if (!isObj(p)) { err(at, "{ intro, makes, materials, quantities?, standards?, caseId? }: each industry's page"); return; }
  onlyKeys(p, ["intro", "makes", "materials", "quantities", "standards", "caseId"], at, err);
  text(err, `${at}.intro`, p.intro);
  text(err, `${at}.materials`, p.materials);
  if (p.quantities !== undefined) text(err, `${at}.quantities`, p.quantities);
  if (!Array.isArray(p.makes) || !p.makes.length || p.makes.length > 8 || !p.makes.every(isStr)) err(`${at}.makes`, "one to eight things the firm makes for this sector");
  if (p.standards !== undefined) {
    if (!Array.isArray(p.standards) || !p.standards.every(isStr)) err(`${at}.standards`, "standards, each as written in certificates.items[].standard");
    else p.standards.forEach((/** @type {string} */ st, /** @type {number} */ i) => {
      if (!ctx.certs.some((c) => c?.standard === st)) err(`${at}.standards[${i}]`, `"${st}" isn't one of the firm's certificates: a sector page names only standards it holds`);
    });
  }
  if (p.caseId !== undefined && !ctx.cases.some((c) => c?.id === p.caseId)) err(`${at}.caseId`, "the id of a case study in cases.items");
}
