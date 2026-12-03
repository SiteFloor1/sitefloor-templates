// Each AI-cue page check (scripts/lib/ai-cues/page.js) against a passing and a failing fixture, in a real browser.
//   npm run test:ai-cues     (CHROMIUM_PATH=<chromium binary> to use a browser other than Playwright's own)
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { pageCues, NUMERAL_CAP_PX } from "../../scripts/lib/ai-cues/page.js";
import { LOOK_EXCEPTIONS } from "../../scripts/lib/ai-cues/index.js";

/** @type {import("@playwright/test").Browser} */ let browser;
before(async () => { browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}); });
after(async () => { await browser?.close(); });

// A 1×1 grey PNG, stretched: stands in for a photograph.
const PHOTO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAAAAAA6fptVAAAACklEQVR4nGNoAAAAggCBd81ytgAAAABJRU5ErkJggg==";

/** Rules found on a page made of `body`. @param {string} body @param {object} [opt] @param {{ width: number, height: number }} [viewport] */
async function rules(body, opt = {}, viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport });
  await page.setContent(`<!doctype html><html><head><style>body{margin:0;font:16px/1.5 sans-serif} img{display:block}</style></head><body>${body}</body></html>`);
  const found = await page.evaluate(pageCues, { numeralCap: NUMERAL_CAP_PX, ...opt });
  await page.close();
  return found;
}
const has = (/** @type {any[]} */ f, /** @type {string} */ rule) => f.some((x) => x.rule === rule);

/** One passing and one failing fixture per check. @type {[string, string, string, string, object?][]} */
const CASES = [
  ["TYPE-02", "tracked-caps",
    `<p style="text-transform:uppercase;letter-spacing:.02em">Opening hours</p><p style="letter-spacing:.1em">Opening hours</p><abbr>UK</abbr>`,
    `<p style="text-transform:uppercase;letter-spacing:.08em">Find us</p>`],
  ["TYPE-02", "tracked-caps", `<p>Plain</p>`, `<p style="letter-spacing:.06em">CASE STUDY</p>`],
  ["TYPE-02", "tracked-caps", `<p>Plain</p>`, `<p class="k"></p><style>.k::before{content:"New in";text-transform:uppercase;letter-spacing:.2em}</style>`],
  ["TYPE-05", "heading-run", `<h1>Sharp fades, <em style="font-style:normal">no rush</em></h1><h2><a href="#">One link</a></h2>`, `<h1>Sharp fades, <em>no rush.</em></h1>`],
  ["TYPE-05", "heading-run", `<h2 style="font-weight:700">What to wear</h2>`, `<h2 style="font-weight:200">What to wear, <b style="font-weight:700">class by class</b></h2>`],
  ["TYPE-06", "heading-colour", `<h1 style="color:#222">Good coffee, <span>early</span></h1>`, `<h1 style="color:#222">Good coffee, <span style="color:#2a7a3b">early.</span></h1>`],
  ["TYPE-07", "gradient-text", `<h1 style="color:#222">Saffra</h1>`,
    `<h1 style="background:linear-gradient(90deg,#c90,#fe8);-webkit-background-clip:text;background-clip:text;color:transparent">Saffra</h1>`],
  ["TYPE-04", "thin-on-photo",
    `<div style="position:relative"><img src="${PHOTO}" style="width:1200px;height:600px"><h1 style="position:absolute;top:100px;left:40px;margin:0;font-size:90px;font-weight:400">Yours for the weekend</h1></div><h2 style="font-size:60px;font-weight:200">Light, but on paper</h2>`,
    `<div style="position:relative"><img src="${PHOTO}" style="width:1200px;height:600px"><h1 style="position:absolute;top:100px;left:40px;margin:0;font-size:90px;font-weight:300">Yours for the weekend</h1></div>`],
  ["TYPE-04", "thin-on-photo", `<p style="font-size:60px;font-weight:300">On paper</p>`,
    `<section style="background:url(${PHOTO}) center/cover;height:500px"><p style="font-size:60px;font-weight:200;margin:0">Lit to be lived in</p></section>`],
  ["TYPE-19", "giant-numeral", `<p style="font-size:160px;margin:0">44</p><p style="font-size:200px;margin:0">Hi</p>`, `<p style="font-size:216px;margin:0">44</p>`],
  ["COMP-13", "device-frame",
    `<figure style="width:300px;height:533px;border-radius:24px;margin:0"><img src="${PHOTO}" style="width:300px;height:533px"></figure><a class="phone" href="tel:1">0161 000 0000</a>`,
    `<figure class="phone" style="width:300px;height:620px;border-radius:36px;background:#111;padding:10px;margin:0"><img src="${PHOTO}" style="width:280px;height:600px"></figure>`],
  ["COMP-13", "device-frame",
    `<div style="width:400px;height:860px;border-radius:24px;padding:16px;background:#f4f1ea"><h3>Opening times</h3><p>Mon</p><p>Tue</p><p>Wed</p><p>Thu</p><p>Fri</p></div>`,
    `<figure class="ph" style="width:280px;aspect-ratio:390/844;border-radius:30px;overflow:hidden;margin:0"><img src="${PHOTO}" style="width:100%;height:100%"></figure>`, {}],
  ["COMP-13", "device-frame", `<div class="cf-ph" style="width:200px;height:440px"><img src="${PHOTO}" style="width:200px;height:440px"></div>`,
    `<figure class="phone" style="width:220px;margin:0"><img src="${PHOTO}" style="width:220px;height:476px"><figcaption>Home on a phone</figcaption></figure>`],
  ["COMP-13", "device-frame", `<div class="screen" style="width:600px;height:380px"><img src="${PHOTO}" style="width:600px;height:380px"></div>`,
    `<div class="laptop" style="width:600px;height:380px"><img src="${PHOTO}" style="width:600px;height:380px"></div>`],
  ["COMP-13", "browser-dots",
    `<div style="width:400px;height:300px;border:1px solid #ccc"><p>Product</p><div style="display:flex;gap:6px;margin-top:150px"><i style="width:12px;height:12px;border-radius:50%;background:#111"></i><i style="width:12px;height:12px;border-radius:50%;background:#c9a"></i><i style="width:12px;height:12px;border-radius:50%;background:#733"></i></div></div>`,
    `<div style="width:600px;height:400px;border:1px solid #ccc"><div style="display:flex;gap:6px;padding:10px"><i style="width:12px;height:12px;border-radius:50%;background:#ff5f57"></i><i style="width:12px;height:12px;border-radius:50%;background:#febc2e"></i><i style="width:12px;height:12px;border-radius:50%;background:#28c840"></i></div></div>`],
  ["COMP-04", "score-panel", `<dl><dt>Performance coaching</dt><dd>Six weeks</dd></dl><p>Accessibility: step-free entrance</p>`,
    `<div class="row"><div><b>98</b><span>Lighthouse on a phone</span></div><div><b>100</b><span>Accessibility</span></div></div>`],
  ["COMP-04", "score-panel", `<p>Loads quickly on a phone.</p>`,
    `<div><div><b>99</b><span>Performance</span></div><div><b>100</b><span>Accessibility</span></div><div><b>100</b><span>SEO</span></div></div>`],
  ["COMP-14", "madlib",
    `<form><label for="pc">Your postcode</label> <input id="pc"> <button>Check</button><p><label>Day <select><option>1</option></select></label> <label>Month <select><option>May</option></select></label></p></form>`,
    `<p>I am <select><option>selling a business</option></select> and I live in <select><option>the UK</option></select>.</p>`],
  ["COMP-14", "madlib", `<label>Rent per month <input></label>`, `<label>For a rent of £<input style="width:80px"> a month</label>`],
  ["COMP-11", "tick-bar",
    `<div style="height:20px;background:repeating-linear-gradient(90deg,#c00 0 10px,#fff 10px 20px)"></div><div style="display:flex;gap:4px"><i style="width:14px;height:14px;background:#000"></i><i style="width:14px;height:14px;background:#000"></i><i style="width:14px;height:14px;background:#000"></i><i style="width:14px;height:14px;background:#000"></i></div>`,
    `<div style="display:flex;gap:3px"><i style="width:5px;height:20px;background:#000"></i><i style="width:5px;height:20px;background:#000"></i><i style="width:5px;height:20px;background:#ccc"></i><i style="width:5px;height:20px;background:#ccc"></i></div>`],
  ["COMP-11", "tick-bar", `<p>4 places left</p>`, `<progress value="4" max="6"></progress>`],
  ["COMP-11", "tick-bar", `<div style="height:16px;background:repeating-linear-gradient(45deg,#000 0 1px,transparent 1px 10px)"></div><div style="height:300px;background:repeating-linear-gradient(90deg,#000 0 1px,transparent 1px 10px)"></div><div style="height:12px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.07) 0 1px,transparent 1px 3px)"></div><div style="height:12px;background:repeating-linear-gradient(90deg,#c96 0 38px,#999 38px 40px)"></div>`,
    `<div style="height:16px;background:repeating-linear-gradient(90deg,#000 0 1px,transparent 1px 10px)"></div>`],
  ["COMP-11", "tick-bar", `<p>4 places left</p>`, `<div style="width:12px;height:300px;background:repeating-linear-gradient(#000 0 1px,transparent 1px 10px)"></div>`],
  ["COMP-12", "pulse-dot",
    `<style>@keyframes spin{to{transform:rotate(1turn)}}@keyframes fade{to{opacity:.5}}</style><i style="display:block;width:12px;height:12px;animation:spin 1s infinite"></i><i style="display:block;width:12px;height:12px;animation:fade 1s 2"></i><div style="width:200px;height:200px;animation:fade 3s infinite"></div>`,
    `<style>@keyframes ping{50%{opacity:.3}}</style><i style="display:block;width:10px;height:10px;border-radius:50%;background:#e8613c;animation:ping 1.6s infinite"></i>`],
  ["COMP-12", "pulse-dot", `<span class="live">Open now</span>`,
    `<style>@keyframes ring{to{transform:scale(2)}}.live::after{content:"";display:inline-block;width:8px;height:8px;border-radius:50%;animation:ring 1s infinite}</style><span class="live">Open now</span>`],
  ["COLOUR-07", "glow-dot", `<i style="display:block;width:10px;height:10px;border-radius:50%;background:#e8613c;box-shadow:0 1px 2px rgba(0,0,0,.2)"></i>`,
    `<i style="display:block;width:10px;height:10px;border-radius:50%;background:#e8613c;box-shadow:0 0 12px rgba(232,97,60,.9)"></i>`],
  ["MOTION-01", "shared-reveal", `<main class="js-reveal"><p class="rv" style="transition:opacity .4s ease">Owned</p></main>`,
    `<main class="js-reveal"><p class="rv" style="transition:opacity .9s cubic-bezier(.2,.8,.2,1), transform .9s cubic-bezier(.2,.8,.2,1)">Shared</p></main>`],
];

for (const [code, rule, pass, fail, opt] of CASES) {
  test(`${code} ${rule}: the failing fixture is caught, the passing one is not`, async () => {
    assert.equal(has(await rules(pass, opt), rule), false, "passing fixture flagged");
    const found = (await rules(fail, opt)).filter((x) => x.rule === rule);
    assert.ok(found.length, "failing fixture not caught");
    assert.ok(found.every((x) => x.code === code && x.sel), "carries its catalogue code and a selector");
  });
}

test("every check honours an exception given for its code (and only for its code)", async () => {
  for (const [code, rule, , fail] of CASES) {
    const wrapped = `<div class="ok">${fail}</div>`;
    const found = (await rules(wrapped)).filter((x) => x.rule === rule && x.sel !== "body"); // MOTION-01 reports on <body>, outside any wrapper
    if (!found.length || found.some((x) => x.eg === "score labels beside numbers")) continue; // never excused: next test
    assert.deepEqual((await rules(wrapped, { exceptions: { [code]: [".ok"] } })).filter((x) => x.rule === rule && x.sel !== "body"), [], `${code} ${rule} ignores its exception`);
    const other = code === "TYPE-02" ? "COMP-04" : "TYPE-02";
    assert.ok((await rules(wrapped, { exceptions: { [other]: [".ok"] } })).some((x) => x.rule === rule), `${code} ${rule} is excused by another code's exception`);
  }
});

test("COMP-04: an exception can excuse naming Lighthouse or PageSpeed, never a panel of scores", async () => {
  const ex = { "COMP-04": [".ok"] };
  assert.deepEqual(await rules(`<div class="ok"><p>Test it free on PageSpeed Insights.</p></div>`, { exceptions: ex }), []);
  const panel = `<div class="ok"><div><b>99</b><span>Performance</span></div><div><b>100</b><span>Accessibility</span></div></div>`;
  assert.deepEqual((await rules(panel, { exceptions: ex })).map((x) => x.eg), ["score labels beside numbers"]);
});

test("TYPE-02: the car-film viewfinder and its timecodes may use tracked caps; the same caps elsewhere fail", async () => {
  const vf = `<div data-feature="carfilm-viewfinder"><p style="text-transform:uppercase;letter-spacing:.12em">Rec</p></div><span class="cf-mark" style="letter-spacing:.1em">TC 01:00:12</span>`;
  assert.equal(has(await rules(vf, { exceptions: LOOK_EXCEPTIONS.viewfinder }), "tracked-caps"), false);
  assert.equal(has(await rules(vf), "tracked-caps"), true);
});

test("TYPE-05/06: Keswold's demo-only “Sample” chip doesn't make its heading mixed; the same chip elsewhere, or a mixed run, does", async () => {
  const h = `<h2 style="font-weight:700">Certificates, current today <span class="tb-sample" style="font-weight:400;color:#777">Sample</span></h2>`;
  const ex = LOOK_EXCEPTIONS.titleblock;
  assert.equal(has(await rules(h, { exceptions: ex }), "heading-run") || has(await rules(h, { exceptions: ex }), "heading-colour"), false);
  assert.equal(has(await rules(h), "heading-run"), true, "without the look's exception it is a mixed heading");
  const mixed = `<h2 style="font-weight:700">Certificates, <em style="font-weight:400">current today</em> <span class="tb-sample">Sample</span></h2>`;
  assert.equal(has(await rules(mixed, { exceptions: ex }), "heading-run"), true, "the exception covers the chip only");
});

test("TYPE-02: Keswold's A–F drawing-border zone letters (single letters) are not tracked caps", async () => {
  const zones = `<div class="tb-zones" aria-hidden="true" style="display:flex;justify-content:space-between;font:600 12px monospace;letter-spacing:.2em">${"ABCDEF".split("").map((l) => `<span>${l}</span>`).join("")}</div>`;
  assert.equal(has(await rules(zones), "tracked-caps"), false);
});

test("TYPE-02: the car-film exception covers the viewfinder and timecodes only, not the look's section marks", async () => {
  const ex = LOOK_EXCEPTIONS.viewfinder;
  const tc = `<span class="cf-tc" style="letter-spacing:.1em">TC 01:00:12</span><span data-tc style="letter-spacing:.1em">REC 00:14</span>`;
  assert.equal(has(await rules(tc, { exceptions: ex }), "tracked-caps"), false);
  assert.equal(has(await rules(`<span class="cf-mark" style="text-transform:uppercase;letter-spacing:.1em">Ceramic coat</span>`, { exceptions: ex }), "tracked-caps"), true);
});

test("TYPE-02: codes and numerals typed in capitals aren't labels; words typed in capitals still are", async () => {
  const codes = ["FRN 000000", "TH 000000", "HXA00000", "PG4K7M2Q", "NW3", "II", "VII", "AM", "SUV", "LB-TUE"]
    .map((c) => `<p style="letter-spacing:.1em">${c}</p>`).join("");
  assert.deepEqual((await rules(codes)).filter((x) => x.rule === "tracked-caps").map((x) => x.eg), []);
  const uppercased = `<p style="text-transform:uppercase;letter-spacing:.1em">Chapter <b>II</b></p><span style="text-transform:uppercase;letter-spacing:.06em">SUV</span>`;
  assert.deepEqual((await rules(uppercased)).filter((x) => x.rule === "tracked-caps").map((x) => x.eg), ["“Chapter” 0.100em"], "the label fails, the numeral and abbreviation inside it don't");
  for (const words of ["NEW IN", "FIND US", "OPEN TODAY"]) assert.equal(has(await rules(`<p style="letter-spacing:.1em">${words}</p>`), "tracked-caps"), true, words);
});

test("TYPE-02: the brand wordmark in the header or footer home link may be tracked up to 0.06em, nothing else", async () => {
  const mark = (/** @type {string} */ where, /** @type {number} */ em) => `<${where}><a href="/" style="letter-spacing:${em}em">VARNELL</a></${where}>`;
  assert.equal(has(await rules(mark("header", 0.05)), "tracked-caps"), false);
  assert.equal(has(await rules(mark("footer", 0.06)), "tracked-caps"), false);
  assert.equal(has(await rules(mark("header", 0.12)), "tracked-caps"), true, "a wider-spaced wordmark (Wexley's) still fails");
  assert.equal(has(await rules(`<main><a href="/" style="letter-spacing:.05em">VARNELL</a></main>`), "tracked-caps"), true, "not in the header or footer");
  assert.equal(has(await rules(`<header><a href="/visit" style="letter-spacing:.05em">VISIT</a></header>`), "tracked-caps"), true, "not the home link");
});

test("COMP-11: a brand mark made of bars in the home link is a logo; the same bars elsewhere are a tick bar", async () => {
  const bars = `<span class="du-mark" style="display:flex;gap:3px">${"<i style='width:4px;height:18px;background:#000'></i>".repeat(6)}</span>`;
  assert.equal(has(await rules(`<header><a href="/">${bars}Datum</a></header><footer><a href="/">${bars}</a></footer>`), "tick-bar"), false);
  assert.equal(has(await rules(`<header><a href="/">${bars}Datum</a></header><footer><div class="name">${bars}</div></footer>`), "tick-bar"), false, "the same mark repeated in the footer");
  assert.equal(has(await rules(`<main>${bars}</main>`), "tick-bar"), true);
});

test("Sitefloor's own \"Free mockup\" bar on case studies is not part of the case study", async () => {
  const bar = `<div class="sfbar gut"><div class="wrap"><a class="sfbtn" href="#"><span style="text-transform:uppercase;letter-spacing:.08em">Free mockup</span></a></div></div>`;
  assert.deepEqual(await rules(bar), []);
  assert.equal(has(await rules(bar.replace("sfbar", "promo")), "tracked-caps"), true);
});

test("Sitefloor's demo chrome (plan switch) is not part of the look", async () => {
  assert.deepEqual(await rules(`<div data-demo-ribbon><b style="text-transform:uppercase;letter-spacing:.2em">Demo</b></div>`), []);
});

test("phone width: the same checks run at 390px", async () => {
  assert.equal(has(await rules(`<p style="text-transform:uppercase;letter-spacing:.1em">Find us</p>`, {}, { width: 390, height: 844 }), "tracked-caps"), true);
});
