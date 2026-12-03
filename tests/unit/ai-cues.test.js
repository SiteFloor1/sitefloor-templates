import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pairedName, sourceCues, listSites, sitesToBlock, groupFindings, siteSection, parseBacklog, renderBacklog, checkAiCues, BACKLOG } from "../../scripts/lib/ai-cues/index.js";

/** A tiny repo: one demo per entry, a shared feature, the core phone bar and a case study. @param {Record<string, any>} demos */
function repo(demos) {
  const root = mkdtempSync(path.join(tmpdir(), "ai-cues-"));
  const w = (/** @type {string} */ f, /** @type {string} */ t) => { mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); writeFileSync(path.join(root, f), t); };
  for (const [slug, s] of Object.entries(demos)) {
    w(`sites/demos/${slug}/site.json`, JSON.stringify({ look: slug, features: ["visit"], business: { name: slug }, ...s }));
    w(`src/looks/${slug}/look.css`, "");
  }
  w("src/features/visit/visit.njk", "{# shared #}\n<div class=\"where\">{{ x }}</div>");
  w("src/core/partials/mobile-bar.njk", "<nav class=\"mbar\"></nav>");
  w("case-studies/ash/index.html", "<!doctype html><title>x</title>");
  return { root, w };
}

test("COPY-21: “X & Y” demo names are caught, one-word and longer names are not", () => {
  for (const n of ["Pellow & Garth", "Saffron and Ash", "Fennick + Lowe"]) assert.equal(pairedName(n), true, n);
  for (const n of ["Laleh", "Kestle", "Corbel Light & Power", "Salt and pepper bakery", "Andersen"]) assert.equal(pairedName(n), false, n);
});

test("COPY-21 and the report-only default-markup checks read the source", async () => {
  const { root, w } = repo({ pair: { business: { name: "Pellow & Garth" } }, owned: {}, copied: {} });
  w("src/looks/owned/features/visit.njk", "<address class=\"own\"></address>");
  w("src/looks/owned/mobile-bar.njk", "<div class=\"own-bar\"></div>");
  w("src/looks/copied/features/visit.njk", "<div class=\"where\">{{ x }}</div>\n"); // the shared markup, copied: still the default
  const found = await sourceCues(root, await listSites(root));
  const of = (/** @type {string} */ site) => found.filter((f) => f.site === `demos/${site}`).map((f) => `${f.code} ${f.sel}`).sort();
  assert.deepEqual(of("pair"), ["COMP-25 features/visit", "COPY-21 business.name", "LAYOUT-11 mobile-bar"]);
  assert.deepEqual(of("owned"), []);
  assert.deepEqual(of("copied"), ["COMP-25 features/visit", "LAYOUT-11 mobile-bar"]);
});

test("blocking: a site is checked when its own files (site folder, look, case study) change or it is new", async () => {
  const { root } = repo({ a: {}, b: {} });
  const sites = await listSites(root);
  const ids = (/** @type {string[]} */ changed, known = ["demos/a", "demos/b", "case-studies/ash"]) => sitesToBlock(sites, changed, new Set(known)).map((s) => s.id);
  assert.deepEqual(ids(["src/looks/a/look.css"]), ["demos/a"]);
  assert.deepEqual(ids(["sites/demos/b/site.json", "case-studies/ash/index.html"]), ["demos/b", "case-studies/ash"]);
  assert.deepEqual(ids(["src/features/visit/visit.njk", "scripts/build.js"]), [], "shared code alone blocks no site");
  assert.deepEqual(ids([], ["demos/a"]), ["demos/b", "case-studies/ash"], "sites missing from the backlog are new");
});

test("the backlog round-trips: sections parse back with their counts, report-only rows counted apart", () => {
  const rows = groupFindings([
    { site: "demos/a", page: "index", code: "TYPE-02", rule: "tracked-caps", sel: "p.k", eg: "“Find us” 0.18em", vp: "desktop" },
    { site: "demos/a", page: "visit", code: "TYPE-02", rule: "tracked-caps", sel: "p.k", eg: "“Find us” 0.18em", vp: "phone" },
    { site: "demos/a", page: "index", code: "MOTION-01", rule: "shared-reveal", sel: "body", eg: "x | y", vp: "desktop" },
  ]);
  const a = rows.get("demos/a") ?? [];
  assert.equal(a.length, 2);
  assert.deepEqual([...a[1].pages], ["index", "visit"]);
  const site = /** @type {any} */ ({ id: "demos/a", slug: "a", name: "A" });
  const text = renderBacklog(new Map([["demos/a", siteSection(site, a)], ["demos/b", siteSection({ ...site, id: "demos/b" }, [])]]));
  const back = parseBacklog(text);
  assert.deepEqual([...back.keys()], ["demos/a", "demos/b"]);
  assert.equal(back.get("demos/a")?.blocking, 1);
  assert.equal(back.get("demos/a")?.report, 1);
  assert.equal(back.get("demos/b")?.blocking, 0);
  assert.match(text, /x \\\| y/, "pipes in evidence are escaped");
});

test("CI: listed failures pass until the site changes; a changed or new site fails until clean; a clean site leaves the backlog", async () => {
  const { root } = repo({ a: {}, b: {} });
  mkdirSync(path.join(root, "dist/demos/a"), { recursive: true });
  mkdirSync(path.join(root, "dist/demos/b"), { recursive: true });
  /** @type {Record<string, any[]>} */ let onPages = { "demos/a": [{ code: "TYPE-02", rule: "tracked-caps", sel: "p.k", eg: "caps" }] };
  const crawl = async (/** @type {any[]} */ sites) => sites.flatMap((s) => (onPages[s.id] ?? []).map((f) => ({ site: s.id, page: "index", vp: "desktop", ...f })));
  const run = (/** @type {any} */ o) => checkAiCues(root, { crawl, changed: [], ...o });

  await run({ report: true });
  const backlog = readFileSync(path.join(root, BACKLOG), "utf8");
  assert.match(backlog, /<!-- site demos\/a blocking=1 report=2 -->/);
  assert.match(backlog, /\| TYPE-02 \| tracked-caps \| `p.k` \| index \| desktop \| caps \|/);

  assert.deepEqual((await run({})).problems, [], "nothing changed: listed failures don't block");
  assert.deepEqual((await run({ changed: ["sites/demos/b/site.json"] })).problems, [], "a clean changed site passes");
  const changedA = (await run({ changed: ["src/looks/a/look.css"] })).problems;
  assert.equal(changedA.length, 1);
  assert.match(changedA[0], /^demos\/a: 1 AI cue\(s\), and its files changed/);

  onPages = {};
  assert.match((await run({ changed: ["src/looks/a/look.css"] })).problems.join(), /demos\/a is clean now, but docs\/AI-CUES-BACKLOG.md still lists/);
  await run({ report: true, only: ["demos/a"] });
  assert.deepEqual((await run({ changed: ["src/looks/a/look.css"] })).problems, []);

  const { w } = { w: (/** @type {string} */ f) => { mkdirSync(path.join(root, f), { recursive: true }); writeFileSync(path.join(root, f, "site.json"), JSON.stringify({ look: "c", features: [], business: { name: "Kestle" } })); } };
  w("sites/demos/c");
  mkdirSync(path.join(root, "dist/demos/c"), { recursive: true });
  onPages = { "demos/c": [{ code: "COMP-13", rule: "device-frame", sel: "figure.phone", eg: "phone" }] };
  assert.match((await run({})).problems.join(), /demos\/c: 1 AI cue\(s\), and it is new/);
});

test("without a build, only the source checks run (CI's ai-cues job runs the pages)", async () => {
  const { root } = repo({ a: {} });
  let crawled = 0;
  const r = await checkAiCues(root, { changed: ["src/looks/a/look.css"], crawl: async (/** @type {any[]} */ s) => { crawled += s.length; return []; } });
  assert.equal(crawled, 0);
  assert.match(r.notes.join(), /page checks skipped/);
  await assert.rejects(() => checkAiCues(root, { report: true, crawl: async () => [] }), /build first/);
});

test("a case study counts as published when its files are in the repo; data-src / data-poster names a script completes are not files", async () => {
  const { root, w } = repo({});
  w("case-studies/reel/index.html", `<video data-poster="ph-share" data-src="ph-share"></video><img src="media/a.webp">`);
  w("case-studies/reel/media/a.webp", "x");
  w("case-studies/gap/index.html", `<img src="media/missing.webp">`);
  const sites = await listSites(root);
  assert.equal(sites.find((s) => s.id === "case-studies/reel")?.missing, 0);
  assert.equal(sites.find((s) => s.id === "case-studies/gap")?.missing, 1, "still listed, with its missing file counted");
});

test("a case study with files outside the repo is still checked and still blocks, and the backlog says so", async () => {
  const { root, w } = repo({});
  w("case-studies/gap/index.html", `<img src="media/missing.webp">`);
  const crawl = async (/** @type {any[]} */ sites) => sites.filter((s) => s.id === "case-studies/gap").map((s) => ({ site: s.id, page: "index", vp: "desktop", code: "TYPE-02", rule: "tracked-caps", sel: "p", eg: "caps" }));
  mkdirSync(path.join(root, "dist/demos/a"), { recursive: true }); // built, as on CI
  const r = await checkAiCues(root, { changed: [], crawl });
  assert.match(r.problems.join(), /case-studies\/gap: 1 AI cue\(s\), and it is new/);
  assert.match(r.notes.join(), /case-studies\/gap: 1 file\(s\) not in the repo/);
  await checkAiCues(root, { report: true, changed: [], crawl });
  assert.match(readFileSync(path.join(root, BACKLOG), "utf8"), /### case-studies\/gap\n\n1 file\(s\) it uses aren't in the repo/);
});
