// The two barber looks' own showpieces: Sett's grade rail and Staith's phone bar that waits for the hero.
import { test, expect, site, start } from "./helpers.js";

const sett = site("demos/barber");
const staith = site("demos/barber-street");

test("Sett: the grade rail reads the fade, its price and who cuts it, and books it", async ({ page }) => {
  const srv = await start(sett);
  await page.goto(srv.base + "/");
  await expect(page.locator("[data-grade-title]")).toHaveText("Skin to a 2");
  await expect(page.locator("[data-grade-facts]")).toHaveText("40 minutes, £22. Kofi and Rio cut the most of these.");
  await page.locator('[data-grade="3"]').click(); // the 2 stays, the other end moves to a 1
  await expect(page.locator("[data-grade-title]")).toHaveText("1 to 2");
  await expect(page.locator("[data-grade-ask]")).toHaveText("Ask for a taper fade: a 1 at the neck, blended up to a 2, longer on top.");
  await expect(page.locator("[data-grade-facts]")).toHaveText("35 minutes, £20. Danny cuts the most of these.");
  await expect(page.locator("[data-grade-book]")).toHaveText("Book a taper fade");
  await expect(page.locator('[data-grade="3"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-grade="0"]')).toHaveAttribute("aria-pressed", "false");
  await page.locator("[data-demo-ribbon]").getByRole("button", { name: "Plus" }).click();
  await expect(page.locator("[data-grade-title]")).toBeHidden();
  await expect(page.locator(".hero").getByRole("link", { name: /Book on WhatsApp/ })).toBeVisible();
  await srv.close();
});

test.describe("Staith on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test("the bar waits until the hero's Directions has scrolled away", async ({ page }) => {
    const srv = await start(staith);
    await page.goto(srv.base + "/");
    const bar = page.locator(".mbar");
    await expect(bar).toBeHidden();
    await page.locator("#queue").scrollIntoViewIfNeeded();
    await expect(bar).toBeVisible();
    await expect(bar.getByRole("link", { name: "Directions" })).toBeVisible();
    await srv.close();
  });
});
