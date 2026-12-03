import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contrast, inkFor, accentProblems, checkBrand, brandCss } from "../../src/core/lib/brand.js";

const staith = JSON.parse(readFileSync(new URL("../../src/looks/staith/look.json", import.meta.url), "utf8")).brand;
const run = (brand, files) => { const e = []; checkBrand({ look: "staith", brand }, staith, (p, m) => e.push(`${p}: ${m}`), files); return e; };

test("contrast follows WCAG", () => {
  assert.equal(contrast("#000000", "#FFFFFF").toFixed(0), "21");
  assert.equal(contrast("#777777", "#777777"), 1);
  assert.equal(inkFor("#A9D4EC", staith.accent.inks), "#16242C");
});

test("every suggested accent and the default are readable on the look", () => {
  for (const c of [staith.accent.default, ...staith.accent.suggested.map((s) => s.hex)]) assert.deepEqual(accentProblems(c, staith), [], c);
});

test("a client's accent must be readable: too dark on Staith's brick is refused with a hint", () => {
  assert.match(run({ accent: "#2E7D6B" }).join(), /brand\.accent: too dark .* try a lighter shade/);
  assert.match(run({ accent: "teal" }).join(), /brand\.accent/);
  assert.deepEqual(run({ accent: "#A8E0C4", type: "classic" }), []);
});

test("type must be one the look offers; unknown settings are refused", () => {
  assert.match(run({ type: "comic" }).join(), /brand\.type: one of classic/);
  assert.match(run({ colour: "#fff" }).join(), /brand\.colour: unknown setting/);
});

test("logo: in img/, small, and no script inside an SVG", () => {
  const files = (size, text = "<svg></svg>") => ({ size: () => size, read: () => text });
  assert.deepEqual(run({ logo: "img/logo.svg" }, files(2000)), []);
  assert.match(run({ logo: "logo.jpg" }, files(2000)).join(), /brand\.logo: a file in img\//);
  assert.match(run({ logo: "img/logo.svg" }, files(null)).join(), /file not found/);
  assert.match(run({ logo: "img/logo.webp" }, files(90 * 1024)).join(), /under 40 KB/);
  assert.match(run({ logo: "img/logo.svg" }, files(900, '<svg onload="alert(1)"></svg>')).join(), /script or event handlers/);
});

test("brand CSS sets the accent, a lighter partner and readable button text", () => {
  assert.equal(brandCss({ brand: {} }, staith), "");
  const css = brandCss({ brand: { accent: "#A8E0C4" } }, staith);
  assert.match(css, /--accent:#A8E0C4/);
  assert.match(css, /--on-accent:#16242C/);
});
