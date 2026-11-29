// @ts-check
/**
 * The shoot-day cloud forecast under the planner: for a date up to nine days ahead, the cloud cover MET Norway
 * forecasts for the middle of that evening's golden hour at the road, credited, with when it was updated (a demo: when
 * its rebuild fetched it). From the shared weather (src/core/js/weather.js): the site's own /weather, never MET from
 * the browser. Nothing at all is shown when the forecast can't be read or doesn't reach the date.
 */
import { cloudAtGolden, cloudWords } from "../../lib/carfilm.js";
import { loadWeather, weatherCredit } from "../../../../core/js/weather.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const line = /** @type {HTMLElement|null} */ (root.closest("[data-feature='carfilm-planner']")?.querySelector("[data-forecast]") ?? document.querySelector("[data-forecast]"));
  if (!line) throw new Error("forecast line missing");
  let ask = 0;
  ctx.watch("plan", async (/** @type {any} */ p) => {
    const mine = ++ask;
    line.hidden = true;
    const days = (Date.parse(`${p.ymd}T12:00:00Z`) - Date.now()) / 86_400_000;
    if (days > 9 || p.line.low) return;
    const w = await loadWeather(ctx, p.road.id);
    if (mine !== ask || !w) return;
    const c = cloudAtGolden(w, p.light, Date.now());
    if (!c) return;
    line.replaceChildren(`Forecast at golden hour: ${cloudWords(c.cloud)}, ${c.cloud}% cloud. `, ...weatherCredit(w, ctx.data.mode === "demo", "Europe/London"));
    line.hidden = false;
  });
}
