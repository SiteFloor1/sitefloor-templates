// Crep kit settings: the demo and the client fixture are valid, and the checks that keep a crep cleaner's site honest
// (an upright phone cut, prices only for materials the shop lists, a real sheet on a client site) refuse the shortcuts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateSite } from "../../src/core/lib/config.js";
import { loadCatalog } from "../../scripts/lib/catalog.js";
import { pageData, features } from "../../src/kits/crep/kit.js";

const demo = JSON.parse(readFileSync("sites/demos/crep-cleaner/site.json", "utf8"));
const client = JSON.parse(readFileSync("tests/fixtures/sites/test-crep-client/site.json", "utf8"));
const catalog = loadCatalog(process.cwd());
const errorsFor = (/** @type {(s: any) => void} */ change, base = demo) => { const s = structuredClone(base); change(s); return validateSite(s, { catalog }).join("\n"); };

test("the demo and the client fixture are valid", () => {
  assert.deepEqual(validateSite(demo, { catalog }), []);
  assert.deepEqual(validateSite(client, { catalog }), []);
});

test("the film needs a wide cut and an upright one, each an mp4 with its still", () => {
  assert.match(errorsFor((s) => { s.hero.film.tall.width = 1920; s.hero.film.tall.height = 1080; }), /hero\.film\.tall/);
  assert.match(errorsFor((s) => { s.hero.film.wide.src = "img/film.mov"; }), /hero\.film\.wide\.src/);
  assert.match(errorsFor((s) => { delete s.hero.film.label; }), /hero\.film\.label/);
});

test("prices are numbers for materials the shop lists, and the line names real services", () => {
  assert.match(errorsFor((s) => { s.crep.services[0].prices.nubuck = 30; }), /crep\.services\[0\]\.prices\.nubuck/);
  assert.match(errorsFor((s) => { s.crep.services[0].prices.leather = "£25"; }), /crep\.services\[0\]\.prices\.leather/);
  assert.match(errorsFor((s) => { s.crep.services[0].days = 0; }), /crep\.services\[0\]\.days/);
  assert.match(errorsFor((s) => { s.crep.line.push("resole"); }), /crep\.line/);
  assert.match(errorsFor((s) => { s.restorations.items[0].service = "resole"; }), /restorations\.items\[0\]/);
  assert.match(errorsFor((s) => { s.aftercare.items[0].material = "nubuck"; }), /aftercare\.items\[0\]/);
  assert.match(errorsFor((s) => { s.crep.sevices = []; }), /crep\.sevices: unknown setting/);
});

test("the home page's hand-over line is one line", () => {
  assert.match(errorsFor((s) => { delete s.handover.line; }), /handover\.line/);
  assert.match(errorsFor((s) => { s.handover.line = "x".repeat(140); }), /handover\.line/);
});

test("a client site reads its own sheet and carries nothing from the demo", () => {
  assert.match(errorsFor((s) => { s.status.source = "simulated"; }, client), /status\.source/);
  assert.match(errorsFor((s) => { s.status.csvUrl = "http://example.com/x.csv"; }, client), /status\.csvUrl/);
  assert.match(errorsFor((s) => { s.status.example = "D-2418"; }, client), /status\.example/);
  assert.match(errorsFor((s) => { s.save.text = "Ask Dunnick."; }, client), /Dunnick demo/);
});

test("every new feature id carries the kit's name, and the page gets only what its features need", () => {
  for (const f of features) assert.match(f.id, /^crep-/);
  const d = pageData(demo).crep;
  assert.equal(d.services.length, demo.crep.services.length);
  assert.equal(d.status.example, "D-2418");
  const noStatus = structuredClone(client); noStatus.features = noStatus.features.filter((/** @type {string} */ f) => f !== "crep-status");
  assert.equal(pageData(noStatus).crep.status, null);
});
