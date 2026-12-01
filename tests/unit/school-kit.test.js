// School kit settings: the demo and the client fixture are valid, and the checks that keep a school's site honest
// (fees as published with VAT, the real inspection report, deadlines that exist every year) refuse the shortcuts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateSite } from "../../src/core/lib/config.js";
import { loadCatalog } from "../../scripts/lib/catalog.js";
import { pageData } from "../../src/kits/school/kit.js";
import { reportPage } from "../../src/kits/school/config.js";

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

test("a client links the school's own report page, never the inspectorate's home, search or about pages", () => {
  for (const url of ["https://www.isi.net/school/westminster-school-7236", "https://isi.net/school/west-house-school-7228/", "https://reports.ofsted.gov.uk/provider/27/108765", "https://files.ofsted.gov.uk/v1/file/50212345"]) {
    assert.equal(reportPage(url.includes("isi") ? "ISI" : "Ofsted", url, false), true, url);
  }
  for (const url of ["https://www.isi.net/", "https://www.isi.net/schools/", "https://www.isi.net/school-search", "https://www.isi.net/about", "http://www.isi.net/school/westminster-school-7236", "https://www.isi.net.evil.co/school/x-1", "https://isi.net@evil.co/school/x-1", "https://www.isi.net/school/westminster-school"]) {
    assert.equal(reportPage("ISI", url, false), false, url);
  }
  for (const url of ["https://reports.ofsted.gov.uk/", "https://reports.ofsted.gov.uk/search?q=x"]) assert.equal(reportPage("Ofsted", url, false), false, url);
  // A demo has no real report: it may point at ISI's list of schools, a client may not.
  assert.equal(reportPage("ISI", "https://www.isi.net/schools/", true), true);
  assert.match(errorsFor((s) => { s.inspection.url = "https://www.isi.net/schools/"; }, client), /inspection\.url/);
});

test("the VAT note can't say the fees exclude VAT", () => {
  for (const note of ["Per term, excluding VAT.", "£ per term + VAT", "Per term plus VAT", "Per term, ex VAT", "Per term, ex-VAT", "VAT-exclusive", "Per term before VAT", "VAT is extra"]) {
    assert.match(errorsFor((s) => { s.fees.vatNote = note; }, client), /fees\.vatNote/, note);
  }
  assert.doesNotMatch(errorsFor((s) => { s.fees.vatNote = "Per term, including VAT at 20%. Nursery fees are exempt from VAT."; }, client), /fees\.vatNote/);
});

test("checked and published dates can't be in the future", () => {
  const ahead = new Date(Date.now() + 40 * 864e5).toISOString().slice(0, 10);
  assert.match(errorsFor((s) => { s.fees.checked = ahead; }, client), /fees\.checked/);
  assert.match(errorsFor((s) => { s.inspection.published = ahead; }, client), /inspection\.published/);
  assert.match(errorsFor((s) => { s.inspection.checked = ahead; }, client), /inspection\.checked/);
});

test("a client site carries nothing from the Mercombe demo", () => {
  assert.match(errorsFor((s) => { s.fees.bursaries.url = "https://mercombe.example/bursaries"; }, client), /Mercombe/);
  assert.match(errorsFor((s) => { s.business.name = "Mercombe"; }, client), /Mercombe/);
  assert.match(errorsFor((s) => { s.inspection = structuredClone(demo.inspection); }, client), /inspection\.url/);
});
