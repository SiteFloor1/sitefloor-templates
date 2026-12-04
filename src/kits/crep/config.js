// @ts-check
/**
 * Validation for the crep kit (sneaker cleaning and restoration): the hero film, materials and services with prices
 * and open days, the hand-over (drop-off and post), the order-status sheet, "Can you save these?", restorations,
 * aftercare, Our work and the page headings. Every price, day, step and word is the shop's own; these checks make
 * sure it is complete and can't mislead. No brand or model names: this trade never sells shoes, and a demo never
 * shows a logo. A misspelt setting is refused rather than silently ignored.
 */

/** @typedef {(path: string, msg: string) => void} Report */
/** @typedef {((rel: string) => boolean)|undefined} Exists */
/** @param {any} v */
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
/** @param {any} v */
const isStr = (v) => typeof v === "string" && v.trim().length > 0;
/** @param {any} v @param {number} lo @param {number} hi */
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const ID = /^[a-z0-9-]{1,30}$/;
const HTTPS = /^https:\/\/[^\s]+$/;
const PAGE_HEADS = ["pricesPage", "postPage", "statusPage", "restorationsPage", "aftercarePage", "workPage", "faqPage"];

/** @param {Report} err @param {string} path @param {any} v */
const text = (err, path, v) => { if (!isStr(v)) err(path, "required text is missing"); };
/** @param {any} o @param {string[]} keys @param {string} at @param {Report} err */
function onlyKeys(o, keys, at, err) {
  if (isObj(o)) for (const k of Object.keys(o)) if (!keys.includes(k)) err(`${at}.${k}`, `unknown setting; allowed: ${keys.join(", ")}`);
}
/** @param {Report} err @param {string} path @param {any} v @param {number} lo @param {number} hi @param {string} what */
function list(err, path, v, lo, hi, what) {
  if (!Array.isArray(v) || v.length < lo || v.length > hi) { err(path, `${lo} to ${hi} ${what}`); return false; }
  return true;
}
/** @param {Report} err @param {string} path @param {any[]} items @returns {Set<string>} */
function ids(err, path, items) {
  /** @type {Set<string>} */ const seen = new Set();
  items.forEach((x, i) => {
    if (!ID.test(x?.id ?? "")) err(`${path}[${i}].id`, "lowercase letters, numbers and dashes");
    else if (seen.has(x.id)) err(`${path}[${i}].id`, `"${x.id}" is used twice`);
    seen.add(x?.id);
  });
  return seen;
}
/** A picture or a clip with its still. @param {Report} err @param {string} path @param {any} p @param {Exists} exists @param {string[]} keys */
function media(err, path, p, exists, keys) {
  if (!isObj(p)) { err(path, `{ ${keys.join(", ")} }`); return; }
  onlyKeys(p, keys, path, err);
  if (!isInt(p.width, 1, 10000) || !isInt(p.height, 1, 10000)) err(path, "width and height in pixels");
  for (const k of ["src", "poster"]) {
    if (!keys.includes(k)) continue;
    if (!isStr(p[k])) err(`${path}.${k}`, "required");
    else if (exists && !exists(p[k])) err(`${path}.${k}`, `file not found: ${p[k]}`);
  }
  if (keys.includes("poster") && isStr(p.src) && !/\.mp4$/.test(p.src)) err(`${path}.src`, "an .mp4 (H.264), so every phone can play it");
  if (keys.includes("alt")) text(err, `${path}.alt`, p.alt);
}

/** @param {any} site @param {Report} err @param {Exists} [exists] */
export function checkCrep(site, err, exists) {
  if (site.kit !== "crep") return;
  if (site.mode !== "demo" && /dunnick/i.test(JSON.stringify(site))) err("site", "the shop's own content, with nothing left from the Dunnick demo");
  checkHero(site.hero, err, exists);
  /** @type {Set<string>} */ let materials = new Set(), services = new Set();
  if (site.crep !== undefined) ({ materials, services } = checkServices(site.crep, err, exists));
  if (site.handover !== undefined) checkHandover(site.handover, err);
  if (site.status !== undefined) checkStatus(site.status, err, site.mode === "demo");
  if (site.save !== undefined) checkSave(site.save, err);
  if (site.restorations !== undefined) checkRestorations(site.restorations, services, err);
  if (site.aftercare !== undefined) checkAftercare(site.aftercare, materials, err);
  if (site.work !== undefined) checkWork(site.work, err, exists);
  for (const k of PAGE_HEADS) if (site[k] !== undefined) { onlyKeys(site[k], ["title", "intro"], k, err); text(err, `${k}.title`, site[k]?.title); }
}

/** The film: one wide cut for large screens, one tall cut for phones (the shop's own 9:16 clip), each with its still. @param {any} h @param {Report} err @param {Exists} exists */
function checkHero(h, err, exists) {
  if (!isObj(h)) return;
  onlyKeys(h, ["kicker", "title", "intro", "film", "credit"], "hero", err);
  text(err, "hero.kicker", h.kicker);
  if (!isObj(h.film)) { err("hero.film", "the shop's film: { label, wide: { src, poster, width, height }, tall: { … } }"); return; }
  onlyKeys(h.film, ["label", "wide", "tall"], "hero.film", err);
  text(err, "hero.film.label", h.film.label);
  media(err, "hero.film.wide", h.film.wide, exists, ["src", "poster", "width", "height"]);
  media(err, "hero.film.tall", h.film.tall, exists, ["src", "poster", "width", "height"]);
  if (isObj(h.film.tall) && h.film.tall.height <= h.film.tall.width) err("hero.film.tall", "the tall cut is upright (9:16), as filmed on a phone");
  if (h.credit !== undefined) text(err, "hero.credit", h.credit);
}

/** @param {any} c @param {Report} err @param {Exists} exists @returns {{ materials: Set<string>, services: Set<string> }} */
function checkServices(c, err, exists) {
  /** @type {Set<string>} */ let materials = new Set(), services = new Set();
  if (!isObj(c)) { err("crep", "{ materials, services, line, order }"); return { materials, services }; }
  onlyKeys(c, ["materials", "services", "line", "order", "note"], "crep", err);
  if (list(err, "crep.materials", c.materials, 2, 6, "materials")) {
    materials = ids(err, "crep.materials", c.materials);
    c.materials.forEach((/** @type {any} */ m, /** @type {number} */ i) => {
      const p = `crep.materials[${i}]`;
      onlyKeys(m, ["id", "name", "photo"], p, err);
      text(err, `${p}.name`, m?.name);
      media(err, `${p}.photo`, m?.photo, exists, ["src", "width", "height", "alt"]);
    });
  }
  if (list(err, "crep.services", c.services, 1, 12, "services")) {
    services = ids(err, "crep.services", c.services);
    c.services.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
      const p = `crep.services[${i}]`;
      onlyKeys(s, ["id", "name", "plural", "days", "from", "prices", "note"], p, err);
      text(err, `${p}.name`, s?.name);
      if (!isInt(s?.days, 1, 60)) err(`${p}.days`, "the shop's open days it takes, 1 to 60");
      if (s?.from !== undefined && typeof s.from !== "boolean") err(`${p}.from`, "true when the price is a starting price");
      if (!isObj(s?.prices) || !Object.keys(s.prices).length) err(`${p}.prices`, "a price in pounds for each material the shop does it on");
      else for (const [k, v] of Object.entries(s.prices)) {
        if (!materials.has(k)) err(`${p}.prices.${k}`, `not one of the materials: ${[...materials].join(", ")}`);
        if (typeof v !== "number" || v < 0 || v > 2000) err(`${p}.prices.${k}`, "pounds, as a number");
      }
    });
  }
  if (list(err, "crep.line", c.line, 1, 6, "services for the line under the film")) {
    c.line.forEach((/** @type {any} */ id, /** @type {number} */ i) => { if (!services.has(id)) err(`crep.line[${i}]`, `not one of the services: ${[...services].join(", ")}`); });
  }
  if (!isObj(c.order)) err("crep.order", "{ opener, dropOff, post }: the first line of the WhatsApp order and the two ways to hand over");
  else { onlyKeys(c.order, ["opener", "dropOff", "post"], "crep.order", err); for (const k of ["opener", "dropOff", "post"]) text(err, `crep.order.${k}`, c.order[k]); }
  if (c.note !== undefined) text(err, "crep.note", c.note);
  return { materials, services };
}

/** @param {any} h @param {Report} err */
function checkHandover(h, err) {
  if (!isObj(h)) { err("handover", "{ line, dropOff, post }"); return; }
  onlyKeys(h, ["line", "dropOff", "post"], "handover", err);
  text(err, "handover.line", h.line);
  if (isStr(h.line) && h.line.length > 110) err("handover.line", "one line for the home page, up to 110 characters");
  text(err, "handover.dropOff", h.dropOff);
  if (!isObj(h.post)) { err("handover.post", "{ text, steps, returnPost, note? }"); return; }
  onlyKeys(h.post, ["text", "steps", "returnPost", "note"], "handover.post", err);
  text(err, "handover.post.text", h.post.text);
  text(err, "handover.post.returnPost", h.post.returnPost);
  if (list(err, "handover.post.steps", h.post.steps, 2, 7, "steps")) h.post.steps.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    onlyKeys(s, ["verb", "text"], `handover.post.steps[${i}]`, err);
    text(err, `handover.post.steps[${i}].verb`, s?.verb); text(err, `handover.post.steps[${i}].text`, s?.text);
  });
  if (h.post.note !== undefined) text(err, "handover.post.note", h.post.note);
}

/** @param {any} s @param {Report} err @param {boolean} demo */
function checkStatus(s, err, demo) {
  if (!isObj(s)) { err("status", "{ source, csvUrl?, staleAfterHours, stages, example? }"); return; }
  onlyKeys(s, ["source", "csvUrl", "staleAfterHours", "stages", "example"], "status", err);
  if (s.source === "simulated") { if (!demo) err("status.source", "\"sheet\" on a client site: simulated orders are for demos only"); }
  else if (s.source === "sheet") { if (!HTTPS.test(s.csvUrl ?? "")) err("status.csvUrl", "the shop's published sheet, an https link ending in output=csv"); }
  else err("status.source", "\"sheet\" (or \"simulated\" on a demo)");
  if (!isInt(s.staleAfterHours, 1, 168)) err("status.staleAfterHours", "hours after which an order that hasn't been updated is no longer shown, 1 to 168");
  if (list(err, "status.stages", s.stages, 2, 7, "stages, in order")) { ids(err, "status.stages", s.stages); s.stages.forEach((/** @type {any} */ x, /** @type {number} */ i) => { onlyKeys(x, ["id", "name"], `status.stages[${i}]`, err); text(err, `status.stages[${i}].name`, x?.name); }); }
  if (s.example !== undefined && (!demo || !/^[A-Z0-9-]{3,16}$/.test(s.example))) err("status.example", "a sample order number, on a demo only");
}

/** @param {any} s @param {Report} err */
function checkSave(s, err) {
  if (!isObj(s)) { err("save", "{ title, text, asks, message }"); return; }
  onlyKeys(s, ["title", "text", "asks", "message"], "save", err);
  for (const k of ["title", "text", "message"]) text(err, `save.${k}`, s[k]);
  if (list(err, "save.asks", s.asks, 2, 5, "photos to ask for")) s.asks.forEach((/** @type {any} */ a, /** @type {number} */ i) => text(err, `save.asks[${i}]`, a));
}

/** @param {any} r @param {Set<string>} services @param {Report} err */
function checkRestorations(r, services, err) {
  if (!isObj(r)) { err("restorations", "{ items, cant?, note? }"); return; }
  onlyKeys(r, ["items", "cant", "note"], "restorations", err);
  if (list(err, "restorations.items", r.items, 1, 10, "kinds of restoration")) {
    ids(err, "restorations.items", r.items);
    r.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
      const p = `restorations.items[${i}]`;
      onlyKeys(x, ["id", "name", "text", "service"], p, err);
      text(err, `${p}.name`, x?.name); text(err, `${p}.text`, x?.text);
      if (x?.service !== undefined && !services.has(x.service)) err(`${p}.service`, `not one of the services: ${[...services].join(", ")}`);
    });
  }
  if (r.cant !== undefined && list(err, "restorations.cant", r.cant, 1, 8, "things the shop doesn't do")) r.cant.forEach((/** @type {any} */ c, /** @type {number} */ i) => text(err, `restorations.cant[${i}]`, c));
  if (r.note !== undefined) text(err, "restorations.note", r.note);
}

/** @param {any} a @param {Set<string>} materials @param {Report} err */
function checkAftercare(a, materials, err) {
  if (!isObj(a)) { err("aftercare", "{ items }"); return; }
  onlyKeys(a, ["items"], "aftercare", err);
  if (!list(err, "aftercare.items", a.items, 1, 6, "materials")) return;
  a.items.forEach((/** @type {any} */ x, /** @type {number} */ i) => {
    const p = `aftercare.items[${i}]`;
    onlyKeys(x, ["material", "steps", "never"], p, err);
    if (!materials.has(x?.material)) err(`${p}.material`, `one of the materials: ${[...materials].join(", ")}`);
    if (list(err, `${p}.steps`, x?.steps, 1, 6, "steps")) x.steps.forEach((/** @type {any} */ s, /** @type {number} */ j) => text(err, `${p}.steps[${j}]`, s));
    if (x?.never !== undefined) text(err, `${p}.never`, x.never);
  });
}

/** Our work: the shop's own upright clips, each with a still and a line. @param {any} w @param {Report} err @param {Exists} exists */
function checkWork(w, err, exists) {
  if (!isObj(w)) { err("work", "{ clips, note? }"); return; }
  onlyKeys(w, ["clips", "note"], "work", err);
  if (list(err, "work.clips", w.clips, 1, 24, "clips")) w.clips.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    const p = `work.clips[${i}]`;
    media(err, p, c, exists, ["src", "poster", "width", "height", "alt", "line"]);
    text(err, `${p}.line`, c?.line);
    if (isObj(c) && c.height <= c.width) err(p, "an upright clip (9:16), as filmed on a phone");
  });
  if (w.note !== undefined) text(err, "work.note", w.note);
}
