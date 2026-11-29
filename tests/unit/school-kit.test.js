// School kit settings: the demo and the client fixture are valid, and the checks that keep a school's site honest
// (fees as published with VAT, the real inspection report, deadlines that exist every year) refuse the shortcuts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateSite } from "../../src/core/lib/config.js";
import { loadCatalog } from "../../scripts/lib/catalog.js";
import { pageData } from "../../src/kits/school/kit.js";

const demo = JSON.parse(readFileSync("sites/demos/school/site.json", "utf8"));
const client = JSON.parse(readFileSync("tests/fixtures/sites/test-school-client/site.json", "utf8"));
const catalog = loadCatalog(process.cwd());
const errorsFor = (/** @type {(s: any) => void} */ change, base = demo) => { const s = structuredClone(base); change(s); return validateSite(s, { catalog }).join("\n"); };

test("the demo and the client fixture are valid", () => {
  assert.deepEqual(validateSite(demo, { catalog }), []);
  assert.deepEqual(validateSite(client, { catalog }), []);
});

test("fees must be the published figures with VAT included, in pounds", () => {
  assert.match(errorsFor((s) => { s.fees.includesVat = false; }), /fees\.includesVat/);
  assert.match(errorsFor((s) => { s.fees.rows[0].fees[0] = "about £4k"; }), /fees\.rows\[0\]\.fees\[0\]/);
  assert.match(errorsFor((s) => { delete s.fees.checked; }), /fees\.checked/);
});

test("the inspection links the real report on ISI or Ofsted, never a summary", () => {
  assert.match(errorsFor((s) => { s.inspection.url = "https://mercombe.example/our-report"; }), /inspection\.url/);
  assert.match(errorsFor((s) => { s.inspection.body = "Good Schools Guide"; }), /inspection\.body/);
});

test("admissions deadlines exist in every year and entry points are real year groups", () => {
  assert.match(errorsFor((s) => { s.admissions.entries[0].deadlines[0] = { id: "x", label: "Register by", day: 29, month: 2, yearsBefore: 0 }; }), /deadlines/);
  assert.match(errorsFor((s) => { s.admissions.entries[0].yearGroup = 5; }), /yearGroup/);
  assert.match(errorsFor((s) => { s.admissions.jurisdiction = "scotland"; }), /jurisdiction/);
});

test("coach stops run in time order and arrive after the last stop", () => {
  assert.match(errorsFor((s) => { s.coaches.routes[0].stops[1].time = "07:00"; }), /coaches\.routes\[0\]/);
  assert.match(errorsFor((s) => { s.coaches.routes[0].arrive = "07:30"; }), /coaches\.routes\[0\]\.arrive/);
});

test("the coach finder, houses and inspection are Signature only", () => {
  const errors = errorsFor((s) => { s.plan = "plus"; });
  for (const id of ["school-coach", "school-houses"]) assert.match(errors, new RegExp(id));
  assert.doesNotMatch(errors, /school-(open|fees|inspection|yearline|term|day)/);
});

test("page data carries only what the scripts need", () => {
  const data = pageData(demo);
  assert.deepEqual(Object.keys(data).sort(), ["admissions", "coaches", "place", "school", "terms"]);
  assert.equal(data.coaches.routes.length, 5);
});
