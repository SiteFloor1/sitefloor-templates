// @ts-check
/**
 * AI-cue checks that need the browser's computed styles (sitefloor-internal audits/ai-cues/CATALOGUE.md codes).
 * `pageCues` runs inside the page (Playwright `page.evaluate`), so it must stay self-contained: no imports, no
 * references to this module's scope. It returns one entry per offending element: { code, rule, sel, eg }.
 *
 * Checks (blocking unless noted):
 *   TYPE-02  tracked-caps     uppercase (text-transform, small caps or all-caps text) with letter-spacing > 0.02em
 *   TYPE-05  heading-run      part of a heading in a different style, weight or face (italic last words, bold half)
 *   TYPE-06  heading-colour   part of a heading in a different colour (two-tone headlines)
 *   TYPE-07  gradient-text    background-clip: text or a transparent text fill
 *   TYPE-04  thin-on-photo    display type (≥ 32px) under weight 400 over a photo, video or background image
 *   TYPE-19  giant-numeral    a numeral set larger than the cap (NUMERAL_CAP_PX)
 *   COMP-13  device-frame     phone or laptop mockups, browser chrome with traffic-light dots
 *   COMP-04  score-panel      Lighthouse / PageSpeed scores on a public page (CLAUDE.md rule 11a)
 *   COMP-14  madlib           a form control inside a sentence (text before and after it on the same line)
 *   COMP-11  tick-bar         progress/meter bars, segmented meters and tick rulers
 *   COMP-12  pulse-dot        a dot (≤ 20px) that animates forever
 *   COLOUR-07 glow-dot        a dot (≤ 20px) with a coloured glow
 *   MOTION-01 shared-reveal   (report only) the shared `.rv` scroll reveal with core's default timing
 */

/** Numerals larger than this (CSS px) are decoration, not information (TYPE-19, COMP-16). */
export const NUMERAL_CAP_PX = 160;

/** In the page: wait for fonts, scroll once through so lazy images and scroll reveals settle, back to the top. */
export async function settle() {
  await document.fonts.ready;
  for (let y = 0; y < document.documentElement.scrollHeight; y += 800) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
  window.scrollTo(0, 0);
  await new Promise((r) => setTimeout(r, 200));
}

/** Codes that are listed in the backlog but never fail a build. */
export const REPORT_ONLY_RULES = new Set(["shared-reveal", "default-markup"]);

/**
 * @param {{ exceptions?: Record<string, string[]>, numeralCap?: number, ignore?: string }} opt
 *   exceptions: code → selectors whose elements (and descendants) are allowed that cue;
 *   ignore: selector for Sitefloor's own demo chrome (plan switch, previews), which belongs to no look.
 * @returns {{ code: string, rule: string, sel: string, eg: string }[]}
 */
export function pageCues(opt) {
  const cap = opt.numeralCap ?? 160;
  // Sitefloor's own chrome, which belongs to no look: the demo plan switch and previews, and the "Free mockup" bar
  // on case studies (copied into each case study for now; it becomes one shared file in the case-study rework).
  const ignoreSel = opt.ignore || "[data-demo-ribbon], [data-look-panel], [data-wa-preview], .sfbar";
  /** @type {{ code: string, rule: string, sel: string, eg: string }[]} */
  const out = [];
  /** Records a cue whatever the exceptions say: for the few things no exception may excuse. */
  const record = (/** @type {string} */ code, /** @type {string} */ rule, /** @type {Element} */ el, /** @type {string} */ eg) => {
    out.push({ code, rule, sel: selectorOf(el), eg: String(eg).replace(/\s+/g, " ").trim().slice(0, 120) });
  };
  const add = (/** @type {string} */ code, /** @type {string} */ rule, /** @type {Element} */ el, /** @type {string} */ eg) => {
    if (!excepted(code, el)) record(code, rule, el, eg); // every check honours the exceptions given for its code
  };
  const excepted = (/** @type {string} */ code, /** @type {Element} */ el) => (opt.exceptions?.[code] ?? []).some((s) => el.closest(s));

  /** A short, stable selector: nearest id or data-feature, then up to three tag.class steps. @param {Element} el */
  function selectorOf(el) {
    const parts = [];
    /** @type {Element | null} */ let e = el;
    while (e && e !== document.documentElement && parts.length < 4) {
      if (e.id && /^[A-Za-z][\w-]*$/.test(e.id)) { parts.unshift(`#${e.id}`); break; }
      const feat = e.getAttribute("data-feature");
      const cls = [...e.classList].filter((c) => /^[A-Za-z_-][\w-]*$/.test(c) && !/^(in|on|is-|js-)/.test(c)).slice(0, 2);
      parts.unshift(e.tagName.toLowerCase() + (feat ? `[data-feature=${feat}]` : "") + cls.map((c) => `.${c}`).join(""));
      if (feat) break;
      e = e.parentElement;
    }
    return parts.join(" > ");
  }

  /** @param {Element} el */
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return false;
    return el.checkVisibility ? el.checkVisibility({ checkVisibilityCSS: true }) : getComputedStyle(el).visibility !== "hidden";
  };
  /** @param {Element} el */
  const ownText = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join("").replace(/\s+/g, " ").trim();
  const px = (/** @type {string} */ v) => parseFloat(v) || 0;
  /** @param {string} c "rgb(…)" or "rgba(…)" → [r, g, b, a] */
  const rgba = (c) => { const m = (c.match(/[\d.]+/g) ?? []).map(Number); return [m[0] ?? 0, m[1] ?? 0, m[2] ?? 0, m.length > 3 ? m[3] : 1]; };
  const chroma = (/** @type {string} */ c) => { const [r, g, b] = rgba(c); return Math.max(r, g, b) - Math.min(r, g, b); };
  const radiusOf = (/** @type {CSSStyleDeclaration} */ cs) => Math.max(px(cs.borderTopLeftRadius), px(cs.borderTopRightRadius), px(cs.borderBottomLeftRadius), px(cs.borderBottomRightRadius));
  const rectOfText = (/** @type {Element} */ el) => {
    const range = document.createRange();
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent?.trim()) continue;
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width < 1) continue;
      x1 = Math.min(x1, r.left); y1 = Math.min(y1, r.top); x2 = Math.max(x2, r.right); y2 = Math.max(y2, r.bottom);
    }
    return x2 > x1 ? { left: x1, top: y1, right: x2, bottom: y2 } : null;
  };

  /** The site's own home link in its header or footer: where the brand wordmark and mark live. */
  const HOME = 'header a[href="/"], header a[href="./"], header a[rel="home"], footer a[href="/"], footer a[href="./"], footer a[rel="home"]';
  /** Capitals that are a code, not words: every token digits, letters mixed with digits or a Roman numeral; or one short abbreviation. @param {string} t */
  const codeLike = (t) => {
    const tokens = t.trim().split(/\s+/);
    const code = (/** @type {string} */ w) => /^[\d.,:/-]+$/.test(w) || (/\d/.test(w) && /\p{L}/u.test(w)) || /^[IVXLCDM]{1,4}$/.test(w);
    const short = (/** @type {string} */ w) => w.split("-").every((p) => /^\p{L}{1,3}$/u.test(p));
    return (tokens.length === 1 && short(tokens[0])) || (tokens.every((w) => code(w) || short(w)) && tokens.some(code));
  };

  /** A repeating gradient across a thin strip that draws visible marks ≤ 2.5px wide, 4–24px apart: a tick ruler. @param {string} bg */
  const ticks = (bg) => {
    for (let i = bg.indexOf("repeating-linear-gradient("); i >= 0; i = bg.indexOf("repeating-linear-gradient(", i + 1)) {
      let depth = 0, j = i + 26, arg = "";
      /** @type {string[]} */ const args = [];
      for (; j < bg.length; j++) {
        const ch = bg[j];
        if (ch === "(") depth++;
        if (ch === ")" && depth-- === 0) break;
        if (ch === "," && depth === 0) { args.push(arg.trim()); arg = ""; } else arg += ch;
      }
      args.push(arg.trim());
      // Straight across the strip only (no angle given means top to bottom); hatching at 45° is a pattern, not a ruler.
      const dir = /^(rgba?\(|transparent)/.test(args[0]) ? "180deg" : args[0];
      if (!/^(-?[\d.]+deg|to (left|right|top|bottom))$/.test(dir) || (/deg$/.test(dir) && parseFloat(dir) % 90 !== 0)) continue;
      /** @type {{ col: string, at: number }[]} */ const stops = [];
      for (const a of args) {
        const col = /^(rgba?\([^)]*\)|transparent)/.exec(a)?.[1];
        if (!col) continue;
        for (const p of a.slice(col.length).match(/-?[\d.]+px/g) ?? []) stops.push({ col, at: parseFloat(p) });
      }
      const period = Math.max(0, ...stops.map((s) => s.at));
      for (let k = 1; k < stops.length; k++) {
        const band = stops[k].at - stops[k - 1].at;
        // Marks you can see (not a woven texture), 4–24px apart (closer is texture, wider is tiles or stripes).
        if (stops[k].col === stops[k - 1].col && band > 0 && band <= 2.5 && period >= band * 4 && period <= 24 && rgba(stops[k].col)[3] >= 0.2) return true;
      }
    }
    return false;
  };

  const all = [...document.body.querySelectorAll("*")].filter((el) => !el.closest(ignoreSel) && !/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|HEAD|META|LINK|OPTION)$/.test(el.tagName));
  const visible = all.filter(shown);

  // Media a line of type can sit on: photos, film, canvases and boxes painted with a background image.
  const media = visible.filter((el) => /^(IMG|VIDEO|CANVAS|IFRAME)$/.test(el.tagName) || /url\(/.test(getComputedStyle(el).backgroundImage))
    .map((el) => el.getBoundingClientRect()).filter((r) => r.width * r.height >= 40000);

  /** TYPE-02 tracked capitals (the element itself, then its ::before / ::after labels). @param {Element} el @param {CSSStyleDeclaration} cs @param {string} text */
  function trackedCaps(el, cs, text) {
    for (const [pseudo, s, t] of [["", cs, text], ...["::before", "::after"].map((p) => { const ps = getComputedStyle(el, p); const c = ps.content; return [p, ps, /^["']/.test(c) ? c.slice(1, -1) : ""]; })]) {
      const st = /** @type {CSSStyleDeclaration} */ (s), tx = /** @type {string} */ (t);
      if ((tx.match(/\p{L}/gu) ?? []).length < 2) continue;
      const styled = st.textTransform === "uppercase" || /small-caps/.test(st.fontVariantCaps);
      // Capitals typed in the source are only a label when they read as words: not a reference number (FRN 000000,
      // PG4K7M2Q, NW3), a Roman numeral (II, VII) or one short abbreviation (AM, SUV, LB-TUE).
      // Uppercasing doesn't change a code that is already capitals (a "II" in an uppercase label is still a numeral).
      const typedCaps = tx === tx.toUpperCase() && tx !== tx.toLowerCase();
      const caps = (styled || typedCaps) && !(typedCaps && codeLike(tx));
      const em = px(st.letterSpacing) / (px(st.fontSize) || 16);
      // The brand wordmark in the header or footer home link may carry light tracking (up to 0.06em).
      const limit = el.closest(HOME) ? 0.0601 : 0.0201;
      if (caps && em > limit && !excepted("TYPE-02", el)) add("TYPE-02", "tracked-caps", el, `${pseudo}“${tx.slice(0, 40)}” ${em.toFixed(3)}em`);
    }
  }

  /** TYPE-07 gradient text, TYPE-04 light display type over a photo, TYPE-19 numerals over the cap. @param {Element} el @param {CSSStyleDeclaration} cs @param {string} text */
  function displayType(el, cs, text) {
    const letters = (text.match(/\p{L}/gu) ?? []).length;
    const size = px(cs.fontSize);
    if (letters && (cs.backgroundClip === "text" || cs.getPropertyValue("-webkit-background-clip") === "text" || /rgba\(0, 0, 0, 0\)|transparent/.test(cs.getPropertyValue("-webkit-text-fill-color")))) {
      add("TYPE-07", "gradient-text", el, `“${text.slice(0, 40)}”`);
    }

    // TYPE-04 light display type over a photograph.
    if (letters >= 3 && size >= 32 && px(cs.fontWeight) < 400 && !excepted("TYPE-04", el)) {
      const tr = rectOfText(el);
      let over = false;
      for (let a = el.parentElement; a && !over; a = a.parentElement) over = /url\(/.test(getComputedStyle(a).backgroundImage);
      if (tr && !over) {
        const area = (tr.right - tr.left) * (tr.bottom - tr.top);
        over = media.some((m) => Math.max(0, Math.min(tr.right, m.right) - Math.max(tr.left, m.left)) * Math.max(0, Math.min(tr.bottom, m.bottom) - Math.max(tr.top, m.top)) >= area * 0.5);
      }
      if (over) add("TYPE-04", "thin-on-photo", el, `weight ${cs.fontWeight} at ${Math.round(size)}px: “${text.slice(0, 40)}”`);
    }

    // TYPE-19 display numerals above the cap.
    const compact = text.replace(/\s/g, "");
    if (size > cap && compact.length && compact.length <= 10 && (compact.match(/\d/g) ?? []).length / compact.length >= 0.5 && !excepted("TYPE-19", el)) {
      add("TYPE-19", "giant-numeral", el, `“${text}” at ${Math.round(size)}px (cap ${cap}px)`);
    }
  }
  for (const el of visible) { const cs = getComputedStyle(el), text = ownText(el); trackedCaps(el, cs, text); displayType(el, cs, text); }

  // TYPE-05 / TYPE-06: headings set in more than one colour, style, weight or face.
  function headings() {
    for (const h of visible.filter((el) => /^H[1-6]$/.test(el.tagName) || el.getAttribute("role") === "heading")) {
      /** @type {Record<string, Map<string, string>>} */
      const seen = { colour: new Map(), style: new Map(), weight: new Map(), face: new Map() };
      const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const t = (n.textContent ?? "").trim();
        const p = n.parentElement;
        if (!t || !/[\p{L}\d]/u.test(t) || !p || !shown(p)) continue;
        const s = getComputedStyle(p);
        // A run a look's exception names (a label set inside the heading, not part of its wording) doesn't count.
        if (!excepted("TYPE-06", p)) seen.colour.set(s.color, t);
        if (excepted("TYPE-05", p)) continue;
        seen.style.set(s.fontStyle === "normal" ? "normal" : "italic", t);
        seen.weight.set(String(Math.round(px(s.fontWeight) / 100) * 100), t); seen.face.set(s.fontFamily.split(",")[0].replace(/["']/g, "").trim(), t);
      }
      const heading = (h.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 50);
      if (seen.colour.size > 1) add("TYPE-06", "heading-colour", h, `“${heading}” in ${seen.colour.size} colours`);
      const mixed = ["style", "weight", "face"].filter((k) => seen[k].size > 1);
      if (mixed.length) add("TYPE-05", "heading-run", h, `“${heading}” mixes ${mixed.map((k) => `${k} (${[...seen[k].keys()].join(" / ")})`).join(", ")}`);
    }
  }

  // COMP-13 device frames.
  /** @type {Element[]} */ const frames = [];
  function deviceFrames() {
    // Class names, token by token: "ph" only on its own ("cf-ph" is a page head), the others also as a suffix.
    const PHONE_WORD = /^(ph|(.*-)?(phones?|iphone|handset|phone-frame|mobile-frame))$/i;
    const SCREEN_WORD = /^(.*-)?(devices?|laptops?|macbook|browsers?|screenframes?|screen-frame|mockups?|bezel)$/i;
    const ratio = (/** @type {DOMRect | undefined} */ b) => (b && b.width ? b.height / b.width : 0);
    for (const el of visible) {
      if (frames.some((f) => f.contains(el))) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const inner = el.querySelectorAll("*").length;
      const shot = el.querySelector("img, video, iframe, canvas");
      if ((!shot && inner < 6) || r.width < 120) continue;
      const words = [...el.classList];
      const tall = (/** @type {number} */ k) => k >= 1.6 && k <= 2.4;
      // Without a telling class name, only something narrower than most of the screen can be a drawn phone.
      const narrow = r.width <= Math.min(520, window.innerWidth * 0.6);
      const first = [...el.children].find((c) => shown(c));
      const fr = first?.getBoundingClientRect();
      const bezel = !!fr && fr.left - r.left >= 4 && r.right - fr.right >= 4 && (px(cs.borderTopWidth) >= 2 || rgba(cs.backgroundColor)[3] > 0.5);
      // A screenshot or film filling most of the box: what a drawn phone holds (a tall card of text is not one).
      const sr = shot?.getBoundingClientRect();
      const screenful = !!sr && sr.width * sr.height >= r.width * r.height * 0.6;
      const phone = (words.some((w) => PHONE_WORD.test(w)) && r.width <= Math.min(520, window.innerWidth * 0.85) && (tall(ratio(r)) || tall(ratio(sr))))
        || (narrow && screenful && tall(ratio(r)) && radiusOf(cs) >= 16 && bezel)
        || (narrow && screenful && ratio(r) >= 2.05 && ratio(r) <= 2.35 && radiusOf(cs) >= 20); // a phone screen's own shape, rounded
      const screen = !phone && words.some((w) => SCREEN_WORD.test(w)) && r.height >= 100;
      if (phone || screen) { frames.push(el); add("COMP-13", "device-frame", el, `${phone ? "phone" : "screen"} frame ${Math.round(r.width)}×${Math.round(r.height)}`); }
    }
  }
  /** …and browser chrome: three small round dots side by side (HTML or SVG circles). */
  function browserDots() {
    for (const el of visible) {
      const kids = [...el.children].filter(shown);
      for (let i = 0; i + 2 < kids.length; i++) {
        const trio = kids.slice(i, i + 3), rs = trio.map((k) => k.getBoundingClientRect());
        const dots = trio.every((k, j) => {
          const r = rs[j], s = getComputedStyle(k);
          if (k.tagName.toLowerCase() === "circle") return r.width >= 4 && r.width <= 20;
          return r.width >= 5 && r.width <= 20 && Math.abs(r.width - r.height) <= 1 && radiusOf(s) >= r.width * 0.4 && !ownText(k);
        });
        const row = dots && rs.every((r) => Math.abs(r.top - rs[0].top) <= 2) && rs[1].left - rs[0].right <= 16 && rs[2].left - rs[1].right <= 16 && rs[1].left > rs[0].left;
        if (!row || frames.some((f) => f.contains(el))) continue;
        // Window controls, not colour swatches: red, amber and green (or three greys), at the top-left corner of a window.
        const cols = trio.map((k) => { const s = getComputedStyle(k); return k.tagName.toLowerCase() === "circle" ? s.fill : s.backgroundColor; });
        const hues = cols.map((c) => { const [r, g, b] = rgba(c), mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 24) return -1; const h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; return (h * 60 + 360) % 360; });
        const traffic = hues.some((h) => h >= 0 && (h <= 20 || h >= 340)) && hues.some((h) => h >= 30 && h <= 60) && hues.some((h) => h >= 80 && h <= 160);
        const greys = hues.every((h) => h === -1);
        let win = el.parentElement;
        for (let up = 0; win && up < 4; up++, win = win.parentElement) { const w = win.getBoundingClientRect(); if (w.width >= 240 && w.height >= 160) break; }
        const wr = win?.getBoundingClientRect();
        const corner = !!wr && wr.width >= 240 && rs[0].top - wr.top <= 48 && rs[0].left - wr.left <= wr.width * 0.25;
        if ((traffic || greys) && corner) { frames.push(el); add("COMP-13", "browser-dots", el, "window dots at the top of a frame"); break; }
      }
    }
  }

  // COMP-04 / rule 11a: score panels (how we measured it is process, not what the site does for the client).
  function scorePanels() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    /** @type {Set<Element>} */ const scored = new Set();
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const p = n.parentElement;
      if (!p || p.closest(ignoreSel) || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(p.tagName) || !shown(p) || scored.has(p)) continue;
      const m = /\b(Lighthouse|PageSpeed|Core Web Vitals)\b/i.exec(n.textContent ?? "");
      if (m) { scored.add(p); add("COMP-04", "score-panel", p, `“${(n.textContent ?? "").trim().slice(0, 60)}”`); }
    }
    // Lighthouse's own category names; a car's "Performance" alone, or one spec table, is not a score panel.
    // A panel of scores is what COMP-04 exists to stop, so no exception excuses it (an exception may excuse naming a tool).
  const LABELS = /^(performance|accessibility|best[ -]practices|seo)$/i;
    /** @type {Set<Element>} */ const panels = new Set();
    for (const el of visible.filter((e) => LABELS.test(ownText(e)))) {
      /** @type {Element | null} */ let a = el.parentElement, found = null;
      for (let up = 0; a && up < 4 && !found; up++, a = a.parentElement) {
        const labels = new Set([...a.querySelectorAll("*")].map((e) => ownText(e).toLowerCase()).filter((t) => LABELS.test(t)));
        const nums = [...a.querySelectorAll("*")].filter((e) => /^\d{1,3}(\.\d+)?\s*(s|ms|%)?$/.test(ownText(e))).length;
        if (labels.size >= 2 && nums >= 2) found = a;
      }
      a = found;
      if (a && ![...panels, ...scored].some((p) => p.contains(/** @type {Element} */ (a)) || /** @type {Element} */ (a).contains(p))) { panels.add(a); record("COMP-04", "score-panel", a, "score labels beside numbers"); }
    }
  }

  // COMP-14 fill-in-the-blank: a control with words before and after it on the same line.
  function madlibs() {
    const CONTROLS = "select, textarea, input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]):not([type=range]), [role=combobox], [contenteditable=true]";
    for (const c of visible.filter((el) => el.matches(CONTROLS))) {
      const cr = c.getBoundingClientRect();
      let block = c.parentElement;
      while (block && /^inline/.test(getComputedStyle(block).display) && block.parentElement) block = block.parentElement;
      if (!block) continue;
      let before = false, after = false;
      const tw = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let n = tw.nextNode(); n; n = tw.nextNode()) {
        const p = n.parentElement;
        if (!/\p{L}{2,}/u.test(n.textContent ?? "") || c.contains(n) || !p || !shown(p)) continue;
        // Not sentence words: a button or link beside the field ("Check"), options, and other controls' own labels.
        if (p.closest("button, a, [role=button], select, option, [role=listbox]")) continue;
        const label = p.closest("label");
        if (label && !label.contains(c)) continue;
        range.selectNodeContents(n);
        const sameLine = [...range.getClientRects()].some((r) => r.width > 1 && r.bottom > cr.top + 2 && r.top < cr.bottom - 2);
        if (!sameLine) continue;
        if (c.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_PRECEDING) before = true; else after = true;
      }
      if (before && after) add("COMP-14", "madlib", c, `“${(block.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 70)}”`);
    }
  }

  // COMP-11 tick-mark progress bars and segmented meters.
  /** Class names of marks drawn inside the header or footer home link (the brand mark). */
  const brandMarks = new Set([...document.querySelectorAll(HOME)].flatMap((a) => [a, ...a.querySelectorAll("*")]).map((e) => (typeof e.className === "string" ? e.className : "")).filter(Boolean));
  function tickBars() {
    for (const el of visible) {
      // A brand mark made of bars (Datum) is a logo, not a meter: in the home link, and the same mark repeated elsewhere.
      if (el.closest(HOME) || (el.classList.length && brandMarks.has(el.className))) continue;
      if (el.matches("progress, meter, [role=progressbar], [role=meter]")) { add("COMP-11", "tick-bar", el, el.tagName.toLowerCase()); continue; }
      const cs = getComputedStyle(el);
      const box = el.getBoundingClientRect(), thin = Math.min(box.width, box.height), long = Math.max(box.width, box.height);
    if (thin <= 48 && long >= thin * 3 && ticks(cs.backgroundImage)) { add("COMP-11", "tick-bar", el, "tick ruler drawn with a repeating gradient"); continue; }
      const kids = [...el.children].filter(shown);
      if (kids.length < 4 || kids.some((k) => (k.textContent ?? "").trim())) continue;
      const rs = kids.map((k) => k.getBoundingClientRect());
      const sameSize = rs.every((k) => Math.abs(k.width - rs[0].width) <= 1 && Math.abs(k.height - rs[0].height) <= 1);
      // Ticks are thin marks: a narrow upright bar or a flat segment, not squares, stars or swatches.
      const w = rs[0].width, h = rs[0].height;
      const small = (w <= 8 && h >= w * 2 && h <= 40) || (h <= 8 && w >= h * 2 && w <= 40);
      const inLine = rs.every((k) => Math.abs(k.top - rs[0].top) <= 1) || rs.every((k) => Math.abs(k.left - rs[0].left) <= 1);
      if (sameSize && small && inLine) add("COMP-11", "tick-bar", el, `${kids.length} equal ticks ${Math.round(rs[0].width)}×${Math.round(rs[0].height)}`);
    }
  }

  // COMP-12 / COLOUR-07 pulsing or glowing dots (the element or its ::before / ::after).
  function dots() {
    for (const el of visible) {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      const small = r.width <= 20 && r.height <= 20;
      const forever = el.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity && !/spin|load/i.test(/** @type {any} */ (a).animationName ?? ""));
      if (small && forever.length) { add("COMP-12", "pulse-dot", el, `${/** @type {any} */ (forever[0]).animationName ?? "animation"} forever`); continue; }
      for (const p of ["::before", "::after"]) {
        const ps = getComputedStyle(el, p);
        if (ps.content === "none" || ps.content === "normal") continue;
        const w = px(ps.width) || r.width, h = px(ps.height) || r.height;
        if (w <= 20 && h <= 20 && /infinite/.test(ps.animationIterationCount) && ps.animationName !== "none" && !/spin|load/i.test(ps.animationName)) { add("COMP-12", "pulse-dot", el, `${p} ${ps.animationName} forever`); break; }
      }
      if (small && radiusOf(cs) >= Math.min(r.width, r.height) * 0.4) {
        const glow = [...cs.boxShadow.matchAll(/(rgba?\([^)]+\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g)].some((m) => +m[4] >= 6 && chroma(m[1]) > 60 && rgba(m[1])[3] > 0.2);
        if (glow) add("COLOUR-07", "glow-dot", el, `glow ${cs.boxShadow.slice(0, 60)}`);
      }
    }
  }

  // MOTION-01 (report only): the shared scroll reveal, still on core's timing, so the look doesn't own its motion.
  function sharedReveal() {
    const reveals = visible.filter((el) => el.classList.contains("rv") && el.closest(".js-reveal"));
    const stock = reveals.filter((el) => { const s = getComputedStyle(el); return /0\.9s/.test(s.transitionDuration) && /cubic-bezier\(0\.2, 0\.8, 0\.2, 1\)/.test(s.transitionTimingFunction); });
    if (stock.length) add("MOTION-01", "shared-reveal", document.body, `${stock.length} blocks use the shared .rv reveal at core's 0.9s timing`);
  }

  headings(); deviceFrames(); browserDots(); scorePanels(); madlibs(); tickBars(); dots(); sharedReveal();
  return out;
}
