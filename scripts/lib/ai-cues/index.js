// @ts-check
/**
 * AI-cue house rules (sitefloor-internal audits/ai-cues/CATALOGUE.md), run against every built site and case study.
 *
 *   npm run rules                              source rules, then the AI cues of new and changed sites (if built)
 *   npm run rules -- --ai-only [--base REF]    the AI cues only; every site that needs checking must be built
 *   npm run rules -- --ai-report [--only a,b]  every existing failure, written to docs/AI-CUES-BACKLOG.md
 *
 * Blocking is for new and changed sites only: a site fails when its own files changed (its site folder and its look,
 * or its case-study folder) or it is not in the backlog yet, and it still has a failure. Everything else already
 * failing stays listed in docs/AI-CUES-BACKLOG.md until it is fixed, so CI stays green while we work through them.
 * A changed site that is now clean must also leave the backlog (regenerate its section with `--ai-report --only`).
 * Report-only checks (a look still using a shared feature's default markup or the shared scroll reveal) are listed
 * but never fail.
 *
 * Built sites: dist/demos/<slug> and dist/clients/<slug> (npm run build); case studies are read from case-studies/.
 * Browser: the installed Playwright Chromium; set CHROMIUM_PATH to use another Chromium binary.
 */
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";
import { pageCues, settle, NUMERAL_CAP_PX, REPORT_ONLY_RULES } from "./page.js";

export const BACKLOG = "docs/AI-CUES-BACKLOG.md";

/** Elements a look may set in tracked caps etc. because the look's idea needs it, by look → code → selectors. */
export const LOOK_EXCEPTIONS = {
  // Car-film: the camera viewfinder and its timecodes are camera language (catalogue TYPE-02 / TYPE-03 exception).
  viewfinder: { "TYPE-02": ['[data-feature="carfilm-viewfinder"]', ".cf-tc", "[data-tc]"] },
  // Title block (Keswold): the "Sample" chip corp-certificates sets inside its heading on demo builds only
  // ({% if demo %}): a label on sample data, not a second colour or weight in the heading's words.
  titleblock: { "TYPE-05": [".tb-sample"], "TYPE-06": [".tb-sample"] },
};

/** Shared features whose visible markup each look should design for itself (golden rule 4), → catalogue code. */
export const LOOK_OWNED_FEATURES = { visit: "find-us block", "plan-visit": "Plan your visit page", questions: "FAQ" };

/**
 * @typedef {{ id: string, kind: "demos" | "clients" | "case-studies", slug: string, name: string, look: string | null,
 *   features: string[], built: string, owned: string[], missing?: number }} Site
 * @typedef {{ site: string, page: string, code: string, rule: string, sel: string, eg: string, vp: string }} Finding
 */

/** "X & Y" / "X and Y" demo names (CLAUDE.md rule 4: one short, real-sounding name). @param {string} name */
export function pairedName(name) {
  return /^\s*\p{Lu}[\p{L}'’-]*\s*(?:&|\+|\band\b)\s*\p{Lu}[\p{L}'’-]*\s*$/u.test(name);
}

/** Template text without comments or spacing, to tell a look's own markup from a copy of the shared one. @param {string} t */
export const normaliseTemplate = (t) => t.replace(/\{#[\s\S]*?#\}/g, "").replace(/\s+/g, "");

/** Every site: demos, clients and published case studies. @param {string} root @returns {Promise<Site[]>} */
export async function listSites(root) {
  /** @type {Site[]} */
  const sites = [];
  for (const kind of /** @type {const} */ (["demos", "clients"])) {
    const dir = path.join(root, "sites", kind);
    for (const e of (await readdir(dir, { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
      const f = path.join(dir, e.name, "site.json");
      if (!existsSync(f)) continue;
      const s = JSON.parse(await readFile(f, "utf8"));
      sites.push({ id: `${kind}/${e.name}`, kind, slug: e.name, name: s.business?.name ?? e.name, look: s.look ?? null, features: s.features ?? [],
        built: path.join(root, "dist", kind, e.name), owned: [`sites/${kind}/${e.name}/`, ...(s.look ? [`src/looks/${s.look}/`] : [])] });
    }
  }
  const cs = path.join(root, "case-studies");
  for (const e of (await readdir(cs, { withFileTypes: true }).catch(() => [])).filter((d) => d.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const html = path.join(cs, e.name, "index.html");
    if (!existsSync(html)) continue;
    // A case study whose files are all in the repo (data-src / data-poster are names a script completes, not files).
    const refs = [...(await readFile(html, "utf8")).matchAll(/(?<![\w-])(?:src|poster)="([^"]+)"/g)].map((m) => m[1].split(/[?#]/)[0]).filter((r) => r && !/^(?:[a-z]+:|\/\/|#)/i.test(r) && !r.includes("${"));
    // Still checked when some files live only on the published page (Elsden): type and layout don't need the pictures.
    const missing = new Set(refs.filter((r) => !existsSync(path.join(cs, e.name, r)))).size;
    sites.push({ id: `case-studies/${e.name}`, kind: "case-studies", slug: e.name, name: e.name, look: null, features: [], built: path.join(cs, e.name), owned: [`case-studies/${e.name}/`], missing });
  }
  return sites;
}

/** AI cues read from the source alone (no build). @param {string} root @param {Site[]} sites @returns {Promise<Finding[]>} */
export async function sourceCues(root, sites) {
  /** @type {Finding[]} */
  const out = [];
  const f = (/** @type {Site} */ s, /** @type {string} */ code, /** @type {string} */ rule, /** @type {string} */ sel, /** @type {string} */ eg) => out.push({ site: s.id, page: "site.json", code, rule, sel, eg, vp: "source" });
  /** @type {Record<string, string>} */ const shared = {};
  for (const s of sites) {
    if (s.kind === "demos" && pairedName(s.name)) f(s, "COPY-21", "paired-name", "business.name", `“${s.name}”: one short, real-sounding name, never “X & Y”`);
    if (!s.look || s.kind === "case-studies") continue;
    const lookDir = path.join(root, "src/looks", s.look);
    const owns = async (/** @type {string} */ own, /** @type {string} */ base) => {
      if (!existsSync(own)) return false;
      shared[base] ??= existsSync(base) ? normaliseTemplate(await readFile(base, "utf8")) : "";
      return normaliseTemplate(await readFile(own, "utf8")) !== shared[base];
    };
    for (const [id, what] of Object.entries(LOOK_OWNED_FEATURES)) {
      if (!s.features.includes(id)) continue;
      const own = (await owns(path.join(lookDir, "features", `${id}.njk`), path.join(root, "src/features", id, `${id}.njk`))) || existsSync(path.join(lookDir, "features", id));
      if (!own) f(s, "COMP-25", "default-markup", `features/${id}`, `look ${s.look} shows the shared ${what} markup; give it src/looks/${s.look}/features/${id}.njk`);
    }
    if (!(await owns(path.join(lookDir, "mobile-bar.njk"), path.join(root, "src/core/partials/mobile-bar.njk")))) {
      f(s, "LAYOUT-11", "default-markup", "mobile-bar", `look ${s.look} shows the shared phone bar; give it src/looks/${s.look}/mobile-bar.njk`);
    }
  }
  return out;
}

/** Built pages of a site, as the URL paths serve.js answers. @param {Site} s @returns {Promise<{ page: string, url: string }[]>} */
async function pagesOf(s) {
  const files = (await readdir(s.built, { recursive: true })).map((f) => String(f).split(path.sep).join("/")).filter((f) => f.endsWith(".html") && !f.startsWith("assets/")).sort();
  return files.map((f) => ({ page: f.replace(/\.html$/, ""), url: f === "404.html" ? "/404.html" : `/${f.replace(/(^|\/)index\.html$/, "$1").replace(/\.html$/, "")}` }));
}

/**
 * Loads every page of the given sites at desktop and phone width and runs the page checks.
 * @param {Site[]} sites @param {{ jobs?: number, log?: (s: string) => void }} [o] @returns {Promise<Finding[]>}
 */
export async function crawl(sites, o = {}) {
  if (!sites.length) return [];
  const { chromium } = await import("@playwright/test");
  const { serve } = await import("../../serve.js");
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  /** @type {Finding[]} */
  const out = [];
  const VPS = { desktop: { width: 1440, height: 900 }, phone: { width: 390, height: 844 } };
  /** @type {{ s: Site, page: string, url: string, vp: keyof typeof VPS, port: number }[]} */
  const queue = [];
  /** @type {import("node:http").Server[]} */
  const servers = [];
  for (const s of sites) {
    const server = /** @type {import("node:http").Server} */ (await serve(s.built, 0));
    servers.push(server);
    const port = /** @type {import("node:net").AddressInfo} */ (server.address()).port;
    for (const p of await pagesOf(s)) for (const vp of /** @type {const} */ (["desktop", "phone"])) queue.push({ s, ...p, vp, port });
  }
  const total = queue.length;
  // The browser tests' day (tests/e2e/test-day.json, what CI builds as), at 11:00 in London: shops are open.
  const { day } = JSON.parse(await readFile(new URL("../../../tests/e2e/test-day.json", import.meta.url), "utf8"));
  const at = new Date(`${day}T11:00:00Z`);
  let done = 0;
  /** @type {string[]} */ const failed = [];
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const ctx = await browser.newContext({ viewport: VPS[job.vp], isMobile: job.vp === "phone", hasTouch: job.vp === "phone", serviceWorkers: "block", reducedMotion: "no-preference", locale: "en-GB", timezoneId: "Europe/London" });
      const origin = `http://localhost:${job.port}`;
      await ctx.route((u) => u.origin !== origin, (r) => r.abort()); // our pages only, repeatable offline
      const page = await ctx.newPage();
      await page.clock.setFixedTime(at); // same answer at any hour: "open now" dots and live states don't come and go
      try {
        await page.goto(origin + job.url, { waitUntil: "load", timeout: 30000 });
        await page.evaluate(settle);
        const exceptions = (job.s.look && LOOK_EXCEPTIONS[/** @type {keyof typeof LOOK_EXCEPTIONS} */ (job.s.look)]) || {};
        const found = await page.evaluate(pageCues, { exceptions, numeralCap: NUMERAL_CAP_PX });
        for (const x of found) out.push({ site: job.s.id, page: job.page, vp: job.vp, ...x });
      } catch (e) { failed.push(`${job.s.id} ${job.page} ${job.vp}: ${String(e).split("\n")[0].slice(0, 160)}`); }
      await ctx.close();
      if (++done % 200 === 0) o.log?.(`  AI cues: ${done}/${total} page loads`);
    }
  };
  try { await Promise.all(Array.from({ length: o.jobs ?? Math.min(6, Math.max(2, os.cpus().length)) }, worker)); }
  finally { await browser.close(); for (const s of servers) s.close(); }
  if (failed.length) throw new Error(`AI cues: ${failed.length} page(s) would not load:\n  ${failed.slice(0, 10).join("\n  ")}`);
  return out;
}

/**
 * One row per site, code, rule and selector, with every page and viewport it was seen on.
 * @param {Finding[]} findings
 * @returns {Map<string, { site: string, code: string, rule: string, sel: string, eg: string, pages: Set<string>, vps: Set<string>, n: number, reportOnly: boolean }[]>} site → rows
 */
export function groupFindings(findings) {
  /** @type {Map<string, any>} */
  const rows = new Map();
  for (const f of findings) {
    const k = `${f.site}\u0000${f.code}\u0000${f.rule}\u0000${f.sel}`;
    const r = rows.get(k) ?? { site: f.site, code: f.code, rule: f.rule, sel: f.sel, eg: f.eg, pages: new Set(), vps: new Set(), n: 0, reportOnly: REPORT_ONLY_RULES.has(f.rule) };
    // The example comes from the first page in order (home first), desktop first, so the file only changes when a finding does.
    const rank = `${f.page === "index" ? "" : f.page}\u0000${f.vp}\u0000${f.eg}`;
    if (!r.rank || rank < r.rank) { r.rank = rank; r.eg = f.eg; }
    r.pages.add(f.page); r.vps.add(f.vp); r.n++;
    rows.set(k, r);
  }
  /** @type {Map<string, any[]>} */
  const bySite = new Map();
  for (const r of [...rows.values()].sort((a, b) => a.code.localeCompare(b.code) || a.sel.localeCompare(b.sel))) (bySite.get(r.site) ?? bySite.set(r.site, []).get(r.site))?.push(r);
  return bySite;
}

const cell = (/** @type {string} */ s) => s.replace(/\|/g, "\\|").replace(/`/g, "'");

/** One site's backlog section. @param {Site} s @param {any[]} rows @returns {{ text: string, blocking: number, report: number }} */
export function siteSection(s, rows) {
  const blocking = rows.filter((r) => !r.reportOnly).length, report = rows.length - blocking;
  const head = `<!-- site ${s.id} blocking=${blocking} report=${report} -->\n### ${s.id}${s.name !== s.slug ? ` (${cell(s.name)})` : ""}\n${
    s.missing ? `\n${s.missing} file(s) it uses aren't in the repo, so its pictures weren't checked (type and layout were).\n` : ""}`;
  if (!rows.length) return { text: `${head}\nClean.\n<!-- /site -->`, blocking, report };
  const order = (/** @type {Set<string>} */ pages) => [...pages].sort((a, b) => (a === "index" ? -1 : b === "index" ? 1 : a.localeCompare(b)));
  const table = rows.map((r) => `| ${r.code}${r.reportOnly ? " (report)" : ""} | ${r.rule} | \`${cell(r.sel)}\` | ${order(r.pages).join(", ")} | ${[...r.vps].sort().join(", ")} | ${cell(r.eg)} |`);
  return { text: `${head}\n| Code | Rule | Selector | Pages | Seen at | Example |\n|---|---|---|---|---|---|\n${table.join("\n")}\n<!-- /site -->`, blocking, report };
}

/** @param {string} text @returns {Map<string, { text: string, blocking: number, report: number }>} sections by site id */
export function parseBacklog(text) {
  /** @type {Map<string, { text: string, blocking: number, report: number }>} */
  const out = new Map();
  for (const m of text.matchAll(/<!-- site (\S+) blocking=(\d+) report=(\d+) -->[\s\S]*?<!-- \/site -->/g)) out.set(m[1], { text: m[0], blocking: +m[2], report: +m[3] });
  return out;
}

/** The whole backlog file from its sections. @param {Map<string, { text: string, blocking: number, report: number }>} sections */
export function renderBacklog(sections) {
  const ids = [...sections.keys()].sort();
  const sum = (/** @type {"blocking" | "report"} */ k) => ids.reduce((n, id) => n + (sections.get(id)?.[k] ?? 0), 0);
  const dirty = ids.filter((id) => (sections.get(id)?.blocking ?? 0) > 0);
  return `# AI-cue backlog

Generated by \`npm run rules -- --ai-report\` (scripts/lib/ai-cues). Do not edit by hand: fix the site, then regenerate
its section with \`npm run rules -- --ai-report --only <site id>\`, after building it as CI does
(\`npm run build -- --site <id> --today <tests/e2e/test-day.json> --as-written\`). Pages are checked at 1440px and 390px
with the clock at 11:00 on that day, so the list is the same whenever it runs.

Every failure of the AI-cue house rules on a built site or case study, by site, code, selector and page. Codes are the
catalogue's (sitefloor-internal \`audits/ai-cues/CATALOGUE.md\`; COPY-21 is the "X & Y" demo name rule, CLAUDE.md rule 4).
A site listed here only fails CI once its own files change (its site folder, its look or its case-study folder) and a
new site fails on its first failure; rows marked "(report)" never fail.

**${dirty.length} of ${ids.length} sites have blocking failures: ${sum("blocking")} rows, plus ${sum("report")} report-only rows.**

| Site | Blocking | Report only |
|---|---|---|
${ids.map((id) => `| ${id} | ${sections.get(id)?.blocking} | ${sections.get(id)?.report} |`).join("\n")}

${ids.map((id) => sections.get(id)?.text).join("\n\n")}
`;
}

/**
 * Files changed on this branch: committed since `base` (merge base when it can be found), staged, unstaged and new.
 * @param {string} root @param {string | undefined} base @returns {string[]}
 */
export function changedFiles(root, base) {
  const git = (/** @type {string[]} */ args) => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\n").filter(Boolean); } catch { return null; } };
  const ref = base ?? (git(["rev-parse", "--verify", "-q", "origin/main"]) ? "origin/main" : undefined);
  const committed = ref ? (git(["diff", "--name-only", `${ref}...HEAD`]) ?? git(["diff", "--name-only", ref, "HEAD"])) : [];
  // Asked for a base and git can't compare with it: say so rather than treat every site as unchanged.
  if (!committed) throw new Error(`AI cues: git could not list the files changed since ${ref}`);
  return [...new Set([...(committed ?? []), ...(git(["diff", "--name-only", "HEAD"]) ?? []), ...(git(["ls-files", "--others", "--exclude-standard"]) ?? [])])];
}

/** Sites that must be clean: changed (own files) or not in the backlog yet. @param {Site[]} sites @param {string[]} changed @param {Set<string>} known */
export function sitesToBlock(sites, changed, known) {
  return sites.filter((s) => !known.has(s.id) || changed.some((f) => s.owned.some((p) => f.startsWith(p))));
}

/** @param {any[]} rows @returns {string} */
const listRows = (rows) => rows.map((r) => `${r.code} ${r.rule} ${[...r.pages].join(", ")} \`${r.sel}\`: ${r.eg}`).join("\n    ");

/**
 * @param {string} root
 * @param {{ report?: boolean, only?: string[], base?: string, requireBuild?: boolean, log?: (s: string) => void, jobs?: number,
 *   changed?: string[], crawl?: typeof crawl }} o  changed/crawl: given by the unit tests instead of git and a browser
 * @returns {Promise<{ problems: string[], notes: string[] }>}
 */
export async function checkAiCues(root, o = {}) {
  const log = o.log ?? (() => {});
  const pages = o.crawl ?? crawl;
  const all = await listSites(root);
  const backlogFile = path.join(root, BACKLOG);
  const sections = parseBacklog(existsSync(backlogFile) ? await readFile(backlogFile, "utf8") : "");
  /** @type {string[]} */ const problems = [], notes = [];

  if (o.report) {
    const unknown = (o.only ?? []).filter((id) => !all.some((s) => s.id === id));
    if (unknown.length) throw new Error(`--only: no site ${unknown.join(", ")} (use ids like demos/barber, case-studies/halde)`);
    const sites = o.only?.length ? all.filter((s) => o.only?.includes(s.id)) : all;
    const unbuilt = sites.filter((s) => !existsSync(s.built));
    if (unbuilt.length) throw new Error(`build first (npm run build:all, or npm run build -- --site <id>): ${unbuilt.map((s) => s.id).join(", ")}`);
    log(`AI cues: reporting on ${sites.length} site(s)…`);
    const rows = groupFindings([...(await sourceCues(root, sites)), ...(await pages(sites, { log, jobs: o.jobs }))]);
    if (!o.only?.length) sections.clear();
    for (const s of sites) sections.set(s.id, siteSection(s, rows.get(s.id) ?? []));
    for (const id of [...sections.keys()]) if (!all.some((s) => s.id === id)) sections.delete(id);
    await mkdir(path.dirname(backlogFile), { recursive: true });
    await writeFile(backlogFile, renderBacklog(sections));
    const dirty = [...sections.values()].filter((x) => x.blocking);
    notes.push(`AI cues: ${BACKLOG} written (${dirty.length} of ${sections.size} sites with blocking failures)`);
    return { problems, notes };
  }

  const changed = o.changed ?? changedFiles(root, o.base);
  const block = sitesToBlock(all, changed, new Set(sections.keys()));
  if (!block.length) { notes.push("AI cues: no new or changed sites"); return { problems, notes }; }
  // Without a build (CI's static job, a fresh clone) only the source checks run here; CI's ai-cues job runs the pages.
  const crawlable = o.requireBuild || existsSync(path.join(root, "dist"));
  const unbuilt = block.filter((s) => !existsSync(s.built));
  const built = crawlable ? block.filter((s) => existsSync(s.built)) : [];
  if (!crawlable) notes.push(`AI cues: page checks skipped for ${block.map((s) => s.id).join(", ")} (nothing built in dist/; CI's ai-cues job runs them)`);
  else if (unbuilt.length) problems.push(`AI cues: build ${unbuilt.map((s) => s.id).join(", ")} first (npm run build -- --site <id>), so its pages can be checked`);
  log(`AI cues: checking ${block.map((s) => s.id).join(", ")}`);
  for (const s of built.filter((x) => x.missing)) notes.push(`AI cues: ${s.id}: ${s.missing} file(s) not in the repo; checked without its pictures`);
  const rows = groupFindings([...(await sourceCues(root, block)), ...(await pages(built, { log, jobs: o.jobs }))]);
  for (const s of block) {
    const blocking = (rows.get(s.id) ?? []).filter((r) => !r.reportOnly);
    const why = sections.has(s.id) ? "its files changed" : "it is new (not in the backlog)";
    if (blocking.length) problems.push(`${s.id}: ${blocking.length} AI cue(s), and ${why}; fix them:\n    ${listRows(blocking)}`);
    else if (built.includes(s) && (sections.get(s.id)?.blocking ?? 0) > 0) problems.push(`${s.id} is clean now, but ${BACKLOG} still lists its failures: run npm run rules -- --ai-report --only ${s.id}`);
    else if (!sections.has(s.id) && built.includes(s)) problems.push(`${s.id} is new and clean: add it to ${BACKLOG} with npm run rules -- --ai-report --only ${s.id}`);
  }
  if (!problems.length) notes.push(`AI cues: OK for ${block.map((s) => s.id).join(", ")}`);
  return { problems, notes };
}
