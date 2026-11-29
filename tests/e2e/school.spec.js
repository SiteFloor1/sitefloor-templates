// School kit and The year line look, as a parent uses them: a date of birth in, the year group and every entry point
// out (and into the calendar), the open-morning bar staying off the date boxes on a phone, the term card's calendar
// file, the coach finder's town buttons, and a Plus client site without the Signature features or any demo code.
import { test, expect, site, start, watchErrors } from "./helpers.js";

const demo = site("demos/school");
const client = site("_fixtures/test-school-client");

test("a date of birth gives the year group, September and the deadlines for that entry point", async ({ page }) => {
  const srv = await start(demo);
  const errors = watchErrors(page);
  await page.goto(srv.base + "/");
  const line = page.locator(".yl-hero [data-feature='school-yearline']");
  await line.locator("[data-sc-d]").selectOption("2");
  await line.locator("[data-sc-m]").selectOption("9");
  await line.locator("[data-sc-y]").selectOption("2018");
  // Born 2 September 2018: the oldest in the year that started Reception in September 2023, so Year 3 now (Oct 2026).
  await expect(line.locator("[data-sc-answer]")).toContainText("Reception, September 2023");
  await expect(line.locator("[data-sc-answer]")).toContainText("Year 3 now");
  await expect(line.locator("[data-sc-answer]")).toContainText("11+");
  await expect(line.locator("[data-sc-dates]")).toContainText("Register by");
  expect(errors).toEqual([]);
  await srv.close();
});

test("on a phone the open-morning bar never covers the date boxes", async ({ page }) => {
  for (const [width, height] of [[360, 740], [390, 844], [412, 915]]) {
    await page.setViewportSize({ width, height });
    const srv = await start(demo);
    await page.goto(srv.base + "/");
    const bar = page.locator(".yl-bar"), boxes = page.locator(".sc-dob");
    for (const y of [0, 120, 240, 360, 480, 600, 720]) {
      await page.evaluate((top) => scrollTo(0, top), y);
      await page.waitForTimeout(150);
      if (!(await bar.isVisible())) continue;
      const b = await boxes.boundingBox(), m = await bar.boundingBox();
      if (b && m) expect(b.y + b.height <= m.y || b.y >= m.y + m.height, `${width}px, scrolled ${y}`).toBe(true);
    }
    await page.evaluate(() => scrollTo(0, 0));
    await srv.close();
  }
});

test("the term card and the year line each give a calendar file", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  for (const button of ["[data-sc-term-ics]", ".sc-yl [data-sc-ics]"]) {
    const download = page.waitForEvent("download");
    await page.locator(button).first().click();
    const file = await (await download).createReadStream();
    let text = ""; for await (const chunk of file) text += chunk;
    expect(text).toContain("BEGIN:VCALENDAR");
    expect(text).toContain("BEGIN:VEVENT");
  }
  await srv.close();
});

test("choosing a town shows its pick-up times and fare", async ({ page }) => {
  const srv = await start(demo);
  await page.goto(srv.base + "/");
  const coach = page.locator("[data-feature='school-coach']");
  await coach.getByRole("button", { name: /Wells/ }).click();
  await expect(coach.locator("[data-sc-coach-big]")).toContainText("07:35");
  await expect(coach.locator("[data-sc-stops]")).toContainText("Croscombe");
  await expect(coach.locator("[data-sc-fare]")).toContainText("£540");
  await srv.close();
});

test("a Plus client site has no coach finder, no houses and no demo words", async ({ page }) => {
  const srv = await start(client);
  await page.goto(srv.base + "/");
  await expect(page.locator("[data-feature='school-coach']")).toHaveCount(0);
  await expect(page.locator("[data-feature='school-yearline']")).toHaveCount(1);
  await expect(page.locator("body")).not.toContainText(/fictional|Sitefloor template demo|Mercombe/);
  await expect(page.locator(".credit, footer")).toContainText("Website by Sitefloor");
  await srv.close();
});
