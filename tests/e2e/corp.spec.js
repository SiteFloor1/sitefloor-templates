// Corporate kit and the Title block look, as a buyer uses them: the title block's live cells (simulated on the demo,
// read from the firm's sheet on a client, old after seven days), the quote asked inside the title block and routed to
// the estimator, routed contacts, certificates that leave on their expiry day, careers that close themselves, the
// visit pass's calendar file, and tap to measure on a client's own part.
import { test, expect, site, start, featuresStarted } from "./helpers.js";

const demo = site("demos/keswold");
const client = site("_fixtures/test-corp-client");

test("the title block: facts, live cells that say when they were updated, and the site's time", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await expect(page.locator("#tb-h1")).toHaveText("Parts to ±0.005 mm.");
  const proto = page.locator("[data-lt='prototype']");
  await expect(proto).toHaveAttribute("data-state", "ok");
  await expect(proto.locator("[data-lt-val]")).toHaveText("5 working days");
  await expect(proto.locator("[data-lt-note]")).toHaveText("Updated today");
  await expect(page.locator("[data-lt='production'] [data-lt-note]")).toHaveText("Updated 17 Oct");
  await expect(page.locator("[data-tb-site]")).toHaveText("Redditch · 10:30 here now");
  await expect(page.locator(".tb-view .tb-ldr")).toHaveCount(2);
  await srv.close();
});

test("Request a quote opens the fields in the title block and the email goes to the estimator", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await page.locator("[data-qb-open]").click();
  const form = page.locator("#qb");
  await expect(form).toBeVisible();
  await expect(page.locator("[data-tb-cells]")).toBeHidden();
  await form.locator("[data-qf-svc]").selectOption("turning");
  await expect(form.locator("[data-qf-asks='turning']")).toBeVisible();
  await expect(form.locator("[data-qf-asks='milling']")).toBeHidden();
  await form.getByLabel("Material and bar size").fill("303 stainless, 25 mm bar");
  await form.getByLabel("Your name").fill("Ann Buyer");
  await form.getByLabel("Email or phone").fill("ann@example.com");
  await form.locator("button[type=submit]").click();
  await expect(form.locator("[data-qf-done]")).toContainText("Tom Harper (Estimator), quotes@keswold.example");
  const href = await form.locator("[data-qf-open]").getAttribute("href") ?? "";
  expect(href).toMatch(/^mailto:quotes@keswold\.example\?subject=Quote%20request%3A%20CNC%20turning&body=/);
  expect(decodeURIComponent(href)).toContain("Material and bar size: 303 stainless, 25 mm bar");
  await form.locator("[data-qb-back]").click();
  await expect(page.locator("[data-tb-cells]")).toBeVisible();
  await srv.close();
});

test("contacts route each subject to its named person; certificates link to their register", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  const who = page.locator("[data-cc-who]:visible");
  await expect(who).toHaveCount(1);
  await expect(who.locator(".cc-name")).toHaveText("Tom Harper");
  await page.getByLabel("Quality or an audit").check();
  await expect(page.locator("[data-cc-who]:visible .cc-name")).toHaveText("Priya Nair");
  await expect(page.locator(".ce-row")).toHaveCount(3);
  await expect(page.locator(".ce-row").first().locator(".ce-chk")).toHaveAttribute("href", /^https:\/\//);
  await srv.close();
});

test("a certificate that expires after the build leaves the page on the day", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2027-10-03T09:00:00Z")); // AS9100D expires 2 October 2027 on the demo
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await expect(page.locator(".ce-row")).toHaveCount(2);
  await expect(page.locator(".ce-std")).not.toContainText(["AS9100D"]);
  await srv.close();
});

test("careers list open vacancies with closing dates; a salary only where given", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/careers");
  await featuresStarted(page);
  const jobs = page.locator(".ck-job");
  await expect(jobs).toHaveCount(3);
  await expect(jobs.first().locator("[data-ck-closes]")).toHaveText("12 November 2026");
  await expect(jobs.nth(1).locator("[data-ck-salary-cell]")).toHaveCount(0);
  await expect(page.locator("[data-ck-none]")).toBeHidden();
  await srv.close();
});

test("the visit pass saves the visit day as a calendar file with the rules", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/visiting");
  await featuresStarted(page);
  await page.locator("[data-cv-date]").fill("2026-10-22");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.locator("[data-cv-form] button").click()]);
  expect(dl.suggestedFilename()).toBe("visit-2026-10-22.ics");
  const ics = await (await dl.createReadStream()).toArray();
  const text = Buffer.concat(ics).toString("utf8");
  expect(text).toContain("DTSTART;VALUE=DATE:20261022");
  expect(text).toContain("Sign in at reception");
  await srv.close();
});

test("a client's live cells come from its sheet and show as old after seven days; vacancies close themselves", async ({ page }) => {
  await page.route("https://docs.google.com/spreadsheets/d/e/TEST/**", (r) => r.fulfill({ status: 200, contentType: "text/csv",
    body: "key,value,updated\nprototype,4 working days,2026-10-19 08:00\nproduction,from 5 weeks,2026-10-09 08:00\n" }));
  await page.route("https://docs.google.com/spreadsheets/d/e/TESTJOBS/**", (r) => r.fulfill({ status: 200, contentType: "text/csv",
    body: "id,title,type,place,closes,line,salary\nturner,CNC turner,Full time,Sheffield,2026-10-30,Run the lathes,\nuk,Inspector,Full time,Sheffield,20/12/2026,UK-format date,\nold,Closed job,Full time,Sheffield,2026-10-01,x,£1\n" }));
  const srv = await start(client);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await expect(page.locator("[data-lt='prototype'] [data-lt-note]")).toHaveText("Updated today");
  const prod = page.locator("[data-lt='production']");
  await expect(prod).toHaveAttribute("data-state", "old");
  await expect(prod.locator("[data-lt-note]")).toHaveText("Old: updated 9 Oct, ask us for today's");
  await page.goto(srv.base + "/careers");
  await featuresStarted(page);
  await expect(page.locator(".ck-job")).toHaveCount(2);
  await expect(page.locator(".ck-job [data-ck-salary-cell]")).toHaveCount(0);
  await expect(page.locator(".ck-job").nth(1).locator("[data-ck-closes]")).toHaveText("20 December 2026");
  await expect(page.locator("[data-ck-ask]")).toBeHidden();
  await srv.close();
});

test("a client's sheet that won't load says 'Ask us', never a figure", async ({ page }) => {
  await page.route("https://docs.google.com/spreadsheets/**", (r) => r.fulfill({ status: 500, body: "" }));
  const srv = await start(client);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await expect(page.locator("[data-lt='prototype']")).toHaveAttribute("data-state", "missing");
  await expect(page.locator("[data-lt='prototype'] [data-lt-val]")).toHaveText("Ask us");
  await page.goto(srv.base + "/careers");
  await featuresStarted(page);
  await expect(page.locator("[data-feature='corp-careers']")).toHaveAttribute("data-ck-state", "unread");
  await expect(page.locator("[data-ck-ask]")).toBeVisible();
  await expect(page.locator("[data-ck-none]")).toBeHidden();
  await srv.close();
});

test("tap to measure on a client's own part shows one dimension at a time", async ({ page }) => {
  const srv = await start(client);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  const pt = page.locator(".tm-pt").first();
  await pt.click();
  await expect(page.locator("#tm-1")).toBeVisible();
  await expect(page.locator("#tm-1")).toContainText("Ø 40.000 +0.025 / 0 · measured on the CMM");
  await pt.click();
  await expect(page.locator("#tm-1")).toBeHidden();
  await srv.close();
});

test("industry pages: the home tile opens the sector's page with its own title block and only current standards", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await page.locator(".ci-v a", { hasText: "Energy" }).click();
  await expect(page).toHaveURL(/\/energy(\.html)?$/);
  await expect(page.locator("#ip-h1")).toHaveText("Energy");
  await expect(page.locator(".tb-cell", { hasText: "Certified" }).locator("a")).toHaveText(["ISO 9001:2015", "ISO 14001:2015"]);
  await expect(page.locator(".ip-case-a")).toContainText("A hydraulic manifold");
  await expect(page.locator(".ip-others a")).toHaveText(["Aerospace", "Motorsport", "Medical"]);
  await srv.close();
});

test("a client with two sites gets the drawn map, numbered pins and each site's time", async ({ page }) => {
  const srv = await start(client);
  await page.goto(srv.base + "/");
  await featuresStarted(page);
  await expect(page.locator(".co-map .co-pin")).toHaveCount(2);
  await expect(page.locator(".co-map")).toHaveAttribute("aria-label", /Sheffield, Leeds/);
  await expect(page.locator("[data-co-tz]").first()).toHaveText("10:30");
  await srv.close();
});

test("IP-01: an industry page hides a standard the day after its certificate expires, without a rebuild", async ({ page }) => {
  const srv = await start(client);
  await page.goto(srv.base + "/process");
  await featuresStarted(page);
  await expect(page.locator("[data-ip-held] li")).toHaveText(["ISO 9001:2015"]);
  await page.clock.setFixedTime(new Date("2030-02-01T09:00:00Z")); // the fixture's certificate expires 31 January 2030
  await page.reload();
  await featuresStarted(page);
  await expect(page.locator("[data-ip-held]")).toBeHidden();
  await srv.close();
});
