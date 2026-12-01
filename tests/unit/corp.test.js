import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { certCurrent, currentCerts, jobOpen, leadCell, leadRowsFromCsv, jobsFromCsv, quoteBody, visitIcs, absoluteTerms, clock, longDate, sheetDay } from "../../src/kits/corp/lib/corp.js";
import { validateSite } from "../../src/core/lib/config.js";
import { loadCatalog } from "../../scripts/lib/catalog.js";
import { HOME_PARTS } from "../../src/kits/corp/home.js";

const demo = JSON.parse(readFileSync("sites/demos/keswold/site.json", "utf8"));
const client = JSON.parse(readFileSync("tests/fixtures/sites/test-corp-client/site.json", "utf8"));
const look = JSON.parse(readFileSync("src/looks/titleblock/look.json", "utf8"));
const catalog = loadCatalog(process.cwd());
const errorsFor = (/** @type {(s: any) => void} */ change, base = client) => { const s = structuredClone(base); change(s); return validateSite(s, { catalog }).join("\n"); };
const DAY = 864e5;

test("the demo and the client fixture are valid", () => {
  assert.deepEqual(validateSite(demo, { catalog }), []);
  assert.deepEqual(validateSite(client, { catalog }), []);
});

test("the look orders every home section the kit has", () => {
  assert.deepEqual([...look.homeOrder].sort(), Object.keys(HOME_PARTS).sort());
});

test("a certificate shows up to and including its expiry day, then leaves", () => {
  assert.equal(certCurrent({ expires: "2027-03-14" }, "2027-03-14"), true);
  assert.equal(certCurrent({ expires: "2027-03-14" }, "2027-03-15"), false);
  assert.equal(certCurrent({ expires: "soon" }, "2027-01-01"), false);
  assert.deepEqual(currentCerts([{ expires: "2026-01-01", n: 1 }, { expires: "2030-01-01", n: 2 }], "2027-01-01").map((c) => c.n), [2]);
});

test("a vacancy closes itself after its closing day", () => {
  assert.equal(jobOpen({ closes: "2026-12-01" }, "2026-12-01"), true);
  assert.equal(jobOpen({ closes: "2026-12-01" }, "2026-12-02"), false);
});

test("a live cell says when it was updated, turns old after the set days, and never shows a missing figure as current", () => {
  const now = Date.parse("2026-11-28T10:00:00Z"), tz = "Europe/London";
  assert.deepEqual(leadCell({ value: "5 working days", updated: now - 60e3 }, now, 7, tz), { state: "ok", value: "5 working days", note: "Updated today" });
  assert.equal(leadCell({ value: "from 3 weeks", updated: now - 2 * DAY }, now, 7, tz).note, "Updated 26 Nov");
  const old = leadCell({ value: "from 3 weeks", updated: now - 9 * DAY }, now, 7, tz);
  assert.equal(old.state, "old");
  assert.equal(old.note, "Old: updated 19 Nov, ask us for today's");
  assert.equal(leadCell({ value: "x", updated: now - 7 * DAY }, now, 7, tz).state, "ok"); // seven days is still fresh
  assert.equal(leadCell({ value: "", updated: now }, now, 7, tz).state, "missing");
  assert.equal(leadCell({ value: "x", updated: NaN }, now, 7, tz).state, "missing");
  assert.equal(leadCell({ value: "x", updated: now + DAY }, now, 7, tz).state, "missing");
  assert.equal(leadCell(undefined, now, 7, tz).state, "missing");
});

test("the lead-time sheet is read by its header, whatever the column order", () => {
  const rows = leadRowsFromCsv("updated,key,value\n2026-11-28 07:30,prototype,5 working days\nnot a time,production,3 weeks\n", "Europe/London");
  assert.equal(rows.prototype.value, "5 working days");
  assert.equal(rows.prototype.updated, Date.parse("2026-11-28T07:30:00Z"));
  assert.ok(Number.isNaN(rows.production.updated));
  assert.deepEqual(leadRowsFromCsv("a,b\n1,2", "Europe/London"), {});
});

test("vacancies from the sheet: closed ones dropped, a blank salary stays blank", () => {
  const csv = "id,title,type,place,closes,line,salary\nsetter,Setter,Full time,Redditch,2026-12-20,Run the mills,\nold,Gone,Full time,Redditch,2026-11-01,x,£30k\n,,,,2027-01-01,no title,\n";
  const jobs = jobsFromCsv(csv, "2026-11-28");
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].title, "Setter");
  assert.equal(jobs[0].salary, undefined);
});

test("the quote email carries the service, the answers given and how to reply", () => {
  const body = quoteBody({ firm: "Keswold", service: "Five-axis milling", answers: [{ ask: "Material", answer: " 6082 " }, { ask: "Needed by", answer: "" }], name: "Ann", company: "", reach: "ann@x.example" });
  assert.match(body, /^Dear Keswold,/);
  assert.match(body, /Please quote for: Five-axis milling\./);
  assert.match(body, /Material: 6082/);
  assert.doesNotMatch(body, /Needed by/);
  assert.doesNotMatch(body, /Company:/);
  assert.match(body, /How to reach me: ann@x\.example$/);
});

test("the visit pass is one all-day event with the rules in it", () => {
  const ics = visitIcs({ date: "2026-12-03", firm: "Keswold", place: "Unit 4, Redditch", rules: ["Boots, glasses", "Sign in"], contact: "Priya, Quality", stamp: "20261128T100000Z" });
  assert.match(ics, /DTSTART;VALUE=DATE:20261203\r\nDTEND;VALUE=DATE:20261204/);
  assert.match(ics, /DESCRIPTION:Boots\\, glasses\\nSign in\\nYour contact: Priya\\, Quality/);
  assert.match(ics, /LOCATION:Unit 4\\, Redditch/);
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 1);
});

test("absolute green words are found as words, not inside others", () => {
  assert.deepEqual(absoluteTerms("We are carbon neutral."), ["carbon neutral"]);
  assert.deepEqual(absoluteTerms("Net-zero by 2030"), ["net zero"]);
  assert.deepEqual(absoluteTerms("Evergreen Way"), []);
  assert.deepEqual(absoluteTerms("Swarf is sorted by alloy."), []);
});

test("clock and dates", () => {
  assert.equal(clock("Europe/London", Date.parse("2026-07-01T06:42:00Z")), "07:42");
  assert.equal(longDate("2028-03-14"), "14 March 2028");
});

test("demo samples never reach a client", () => {
  assert.match(errorsFor((s) => { s.cases.items[0] = { ...s.cases.items[0], sample: true }; delete s.cases.items[0].permission; }), /sample case studies are demo only/);
  assert.match(errorsFor((s) => { delete s.cases.items[0].permission; }), /written permission/);
  assert.match(errorsFor((s) => { s.fai.sample = true; }), /sample report is demo only/);
  assert.match(errorsFor((s) => { s.careers = { title: "Careers", source: "sample", apply: "a@b.example", items: [] }; }), /sample vacancies are demo only/);
  assert.match(errorsFor((s) => { s.leadTimes.source = "simulated"; }), /only a demo simulates/);
  assert.match(errorsFor((s) => { s.leadTimes.cells[0].sample = { value: "1 day", daysAgo: 0 }; }), /demo only/);
  assert.match(errorsFor((s) => { s.certificates.items[0].number = "000000"; }), /all zeros is the demo.s/);
  assert.match(errorsFor((s) => { s.company.number = "00000000"; }), /00000000 is the demo's/);
});

test("certificates need their number, body, expiry and a link to check them", () => {
  assert.match(errorsFor((s) => { delete s.certificates.items[0].body; }), /certificates\.items\[0\]\.body/);
  assert.match(errorsFor((s) => { s.certificates.items[0].expires = "March 2028"; }), /expiry date/);
  assert.match(errorsFor((s) => { s.certificates.items[0].checkUrl = "ukas.com"; }), /where it can be checked/);
});

test("photo labels and tap to measure need the client's own part", () => {
  assert.match(errorsFor((s) => { s.titleblock.ownPart = false; delete s.titleblock.measure; }), /photo labels need the firm's own part/);
  assert.match(errorsFor((s) => { delete s.titleblock.ownPart; s.titleblock.labels = []; }), /tap to measure needs the firm's own part/);
  // A demo may label its stock photograph; tap to measure is clientOnly, so `npm run rules` keeps it off every demo.
  assert.equal(demo.features.includes("corp-measure"), false);
});

test("sustainability claims are evidenced and dated; absolute claims are verified", () => {
  assert.match(errorsFor((s) => { delete s.sustainability.claims[0].evidence; }), /the evidence it rests on/);
  assert.match(errorsFor((s) => { s.sustainability.claims[0].date = "last year"; }), /YYYY-MM-DD/);
  assert.match(errorsFor((s) => { s.sustainability.claims[0].claim = "We are carbon neutral."; }), /"carbon neutral" is an absolute claim/);
  assert.equal(errorsFor((s) => { s.sustainability.claims[0] = { ...s.sustainability.claims[0], claim: "Our Redditch site is carbon neutral for scope 1 and 2.", verification: { by: "A named verifier", method: "PAS 2060 assessment", date: "2026-09-01" } }; }), "");
});

test("the company's legal details are required on every corp site", () => {
  assert.match(errorsFor((s) => { delete s.company; }), /a company's website must show them/);
  assert.match(errorsFor((s) => { s.company.registeredIn = "UK"; }), /England and Wales/);
  assert.match(errorsFor((s) => { s.company.number = "1234"; }), /eight-character company number/);
});

test("routing: quotes go to a subject someone leads; the visit host is a person", () => {
  assert.match(errorsFor((s) => { s.quote.to = "nobody"; }), /quote\.to/);
  assert.match(errorsFor((s) => { s.contacts.subjects[0].lead = "ghost"; }), /who handles it/);
  assert.match(errorsFor((s) => { s.visiting.contact = "ghost"; }), /hosts visits/);
});

test("industries each have their own photograph", () => {
  assert.match(errorsFor((s) => { s.industries.items[1].photo = { ...s.industries.items[0].photo }; }), /each industry has its own photograph/);
});

test("CO-01: vacancy closing dates are read as YYYY-MM-DD or a UK sheet's DD/MM/YYYY", () => {
  assert.equal(sheetDay("2026-12-20"), "2026-12-20");
  assert.equal(sheetDay("20/12/2026"), "2026-12-20");
  assert.equal(sheetDay("5/1/2027"), "2027-01-05");
  assert.equal(sheetDay("31/02/2026"), "");
  assert.equal(sheetDay("12/20/2026"), "");
  const jobs = jobsFromCsv("id,title,type,place,closes,line,salary\nturner,CNC turner,Full time,Sheffield,20/12/2026,Run the lathes,\n", "2026-11-28");
  assert.equal(jobs.length, 1);
  assert.equal(jobs[0].closes, "2026-12-20");
  assert.equal(jobsFromCsv("id,title,type,place,closes,line,salary\nold,Old,x,y,27/11/2026,z,\n", "2026-11-28").length, 0);
});

test("CO-04: absolute green claims are caught with hyphens or spaces, in word forms, and the added terms", () => {
  for (const [claim, term] of [["We are climate-neutral.", "climate neutral"], ["Climate neutral since 2024", "climate neutral"], ["Eco friendly packaging", "eco friendly"], ["eco-friendly", "eco friendly"],
    ["Carbon negative by 2030", "carbon negative"], ["A zero carbon site", "zero carbon"], ["carbon-free power", "carbon free"], ["Zero waste to landfill", "zero waste"],
    ["Sustainably sourced aluminium", "sustainab*"], ["Our sustainability record", "sustainab*"], ["planet-friendly coolant", "planet friendly"], ["Planet friendly", "planet friendly"],
    ["net zero", "net zero"], ["net-zero", "net zero"], ["zero-emissions vans", "zero emission*"]]) {
    assert.ok(absoluteTerms(claim).includes(term), `${claim} → ${term}`);
  }
  for (const plain of ["Swarf is sorted by alloy and collected for recycling.", "Our Greenwich office", "Evergreen Way, Redditch"]) assert.deepEqual(absoluteTerms(plain), [], plain);
  assert.match(errorsFor((s) => { s.sustainability.claims[0].claim = "Our machining is climate-neutral."; }), /"climate neutral" is an absolute claim/);
});

test("P3: any all-zero certificate number, demo sample wording and the sample flags are refused on a client", () => {
  assert.match(errorsFor((s) => { s.certificates.items[0].number = "FM 000000"; }), /all zeros is the demo's/);
  assert.match(errorsFor((s) => { s.sustainability.sample = true; }), /sample claims are demo only/);
  assert.match(errorsFor((s) => { s.sustainability.claims[0].evidence.title = "Waste transfer notes (sample)"; }), /demo sample wording/);
  assert.match(errorsFor((s) => { s.fai.note = "Sample report. A client shows its own."; }), /demo sample wording/);
  assert.match(errorsFor((s) => { delete s.sustainability.sample; }, demo), /a demo's claims are samples/);
});

test("industry pages: each industry has its page; standards only from the firm's certificates; ids aren't page names", () => {
  assert.match(errorsFor((s) => { delete s.industries.items[0].page; }), /each industry's page/);
  assert.match(errorsFor((s) => { s.industries.items[0].page.standards = ["ISO 13485:2016"]; }), /isn't one of the firm's certificates/);
  assert.match(errorsFor((s) => { s.industries.items[0].page.caseId = "nope"; }), /a case study in cases\.items/);
  assert.match(errorsFor((s) => { s.industries.items[0].id = "quote"; }), /already a page name/);
  assert.equal(errorsFor((s) => { s.features = s.features.filter((f) => f !== "corp-industry-pages"); s.industries.items.forEach((i) => delete i.page); }), "");
});

test("offices are placed on the UK outline from their own coordinates", async () => {
  const { project, inUk } = await import("../../src/kits/corp/lib/uk-map.js");
  const sheffield = project(53.38, -1.47), leeds = project(53.8, -1.55), london = project(51.51, -0.13);
  assert.ok(leeds.y < sheffield.y && sheffield.y < london.y, "north is up");
  assert.ok(london.x > sheffield.x, "east is right");
  assert.equal(inUk(53.38, -1.47), true);
  assert.equal(inUk(-1.47, 53.38), false); // swapped
  assert.match(errorsFor((s) => { s.offices.items[0].lat = -1.47; s.offices.items[0].lon = 53.38; }), /lat and lon/);
  assert.match(errorsFor((s) => { s.offices.items = [s.offices.items[0]]; }), /two or more sites/);
});

test("P3: the UK check leaves out the Republic of Ireland but keeps Cornwall, Scilly and Northern Ireland", async () => {
  const { inUk } = await import("../../src/kits/corp/lib/uk-map.js");
  for (const [lat, lon] of [[53.35, -6.26], [51.9, -8.47], [53.27, -9.05], [52.34, -6.46]]) assert.equal(inUk(lat, lon), false, `${lat},${lon}`);
  for (const [lat, lon] of [[50.12, -5.54], [50.07, -5.71], [49.91, -6.31], [54.6, -5.93], [54.18, -6.34], [54.34, -7.64], [58.21, -6.39]]) assert.equal(inUk(lat, lon), true, `${lat},${lon}`);
});
