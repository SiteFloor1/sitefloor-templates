// Crep kit and The bench look, as a customer uses them: the film and the line filling a laptop's first screen with
// nothing over the film, the builder's rows filling when tapped and carrying the order to WhatsApp, an order number
// giving its stage (and an unknown one giving none), a clip playing on tap, and a Plus client site without the
// Signature features or any demo code.
import { test, expect, site, start, watchErrors } from "./helpers.js";

const demo = site("demos/crep-cleaner");
const client = site("_fixtures/test-crep-client");

test("on a laptop the film and the line fill the first screen, and the film is never shown larger than it was shot", async ({ page }) => {
  const srv = await start(demo);
  const errors = watchErrors(page);
  for (const [width, height] of [[1366, 768], [1440, 900], [2560, 1440]]) {
    await page.setViewportSize({ width, height });
    await page.goto(srv.base + "/");
    const film = await page.locator(".bn-hero .cr-film").boundingBox(), line = await page.locator("[data-cr-line]").boundingBox();
    if (!film || !line) throw new Error("hero missing");
    expect(line.y + line.height, `${width}px: the line is on the first screen`).toBeLessThanOrEqual(height);
    expect(line.y, `${width}px: the line is under the film`).toBeGreaterThanOrEqual(film.y + film.height);
    expect(film.width, `${width}px: no wider than the film`).toBeLessThanOrEqual(1772);
    expect(film.height, `${width}px: no taller than the film`).toBeLessThanOrEqual(996);
    expect(Math.round(film.x + film.width), `${width}px: the film runs off the right edge`).toBe(width);
  }
  await expect(page.locator("[data-cr-line]")).toHaveText(/^Repaints, from £60\. Back by \w+( \d+ \w+)?\.$/);
  expect(errors).toEqual([]);
  await srv.close();
});

test("on a phone the upright film comes first and the name row sits under it, clear of the line", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  const film = await page.locator(".bn-hero .cr-film").boundingBox(), rail = await page.locator(".bn-rail").boundingBox(), line = await page.locator("[data-cr-line]").boundingBox();
  if (!film || !rail || !line) throw new Error("hero missing");
  expect(rail.y).toBeGreaterThanOrEqual(film.y + film.height - 1);
  expect(line.y).toBeGreaterThanOrEqual(rail.y + rail.height - 1);
  await page.locator(".burger").click();
  await expect(page.locator("#mnav")).toBeVisible();
  await expect(page.locator("#mnav a", { hasText: "Aftercare" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#mnav")).toBeHidden();
  await srv.close();
});

test("the builder: a material and rows tapped give the price, the day and the WhatsApp order", async ({ page }) => {
  const srv = await start(demo);
  const errors = watchErrors(page);
  await page.goto(srv.base + "/");
  const b = page.locator("[data-feature='crep-builder']");
  await expect(b.locator("[data-cr-sum]")).toContainText("Leather, deep clean: £25.");
  await b.locator("[data-cr-mat='suede']").click();
  const redye = b.locator("[data-cr-svc='redye']"), repaint = b.locator("[data-cr-svc='repaint']");
  await expect(repaint).toBeDisabled();
  await expect(repaint).toContainText("not on suede");
  await redye.click();
  await expect(redye).toHaveAttribute("aria-pressed", "true");
  await expect(b.locator("[data-cr-sum]")).toContainText("Suede, deep clean and suede re-dye: £62. Back by");
  const href = decodeURIComponent((await b.locator("[data-cr-send]").getAttribute("href")) ?? "");
  expect(href).toContain("Upper: Suede");
  expect(href).toContain("- Suede re-dye: £30");
  expect(href).toContain("Total: £62");
  await redye.click();
  await b.locator("[data-cr-svc='deep-clean']").click();
  await expect(b.locator("[data-cr-sum]")).toHaveText("Suede. Tap what they need.");
  // No default tick-boxes: the rows are the look's own buttons.
  expect(await b.locator("input").count()).toBe(0);
  expect(errors).toEqual([]);
  await srv.close();
});

test("an order number gives its stage; an unknown one gives a plain sentence and no stage", async ({ page }) => {
  const srv = await start(demo);
  const errors = watchErrors(page);
  await page.goto(srv.base + "/status");
  const s = page.locator("[data-feature='crep-status']");
  await expect(s.locator("[data-cr-say]")).toContainText("Re-dyed this morning");
  await expect(s.locator("[data-cr-stage='drying']")).toHaveAttribute("aria-current", "step");
  await expect(s.locator("[data-cr-ready]")).toHaveText("Friday, from midday");
  await s.locator("[data-cr-order]").fill("d-0000");
  await s.locator("button[type=submit]").click();
  await expect(s.locator("[data-cr-say]")).toContainText("isn't on our list");
  await expect(s.locator("[data-cr-facts]")).toBeHidden();
  expect(await s.locator("[aria-current]").count()).toBe(0);
  expect(errors).toEqual([]);
  await srv.close();
});

test("a clip is a still until tapped, and only one plays at a time", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/our-work");
  const clips = page.locator("[data-cr-clip]");
  expect(await page.locator(".cr-work video").count()).toBe(0);
  await clips.nth(0).click();
  await expect(clips.nth(0)).toHaveAttribute("aria-pressed", "true");
  await expect(clips.nth(0)).toContainText("Stop");
  await clips.nth(1).click();
  await expect(clips.nth(0)).toHaveAttribute("aria-pressed", "false");
  await expect(clips.nth(1)).toHaveAttribute("aria-pressed", "true");
  await srv.close();
});

test("the packing slip starts with the order built on this visit", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  await page.locator("[data-cr-svc='protect']").click();
  await page.goto(srv.base + "/post");
  await expect(page.locator("[data-cr-slip-work]")).toHaveValue("Leather: Deep clean, Protection (£31)");
  await srv.close();
});

test("a Plus client site has the prices, posting and order status, and no Signature features or demo code", async ({ page }) => {
  const srv = await start(client);
  const errors = watchErrors(page);
  await page.goto(srv.base + "/");
  await expect(page.locator("[data-cr-line]")).toContainText("Back by");
  await expect(page.locator("[data-feature='crep-prices'] tbody tr")).toHaveCount(7);
  expect(await page.locator("[data-feature='crep-builder'], [data-feature='crep-work'], [data-demo-ribbon]").count()).toBe(0);
  await expect(page.locator("a.by")).toHaveText("Website by Sitefloor");
  await page.goto(srv.base + "/post");
  expect(await page.locator("[data-feature='crep-slip']").count()).toBe(0);
  await expect(page.locator(".cr-steps dt").first()).toHaveText("Message");
  // The sheet can't be read here (no network in tests): the page says so plainly and shows no stage.
  await page.route("**/pub?output=csv", (r) => r.abort());
  await page.goto(srv.base + "/status#D-2418");
  await expect(page.locator("[data-cr-say]")).toContainText("can't show this right now");
  expect(await page.locator("[data-cr-stage][aria-current]").count()).toBe(0);
  expect(errors.filter((e) => !/Failed to load resource|net::ERR/.test(e))).toEqual([]);
  await srv.close();
});
