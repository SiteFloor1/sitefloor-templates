// @ts-check
/**
 * The film and the line. The still paints first; once the page has loaded the film for this screen (wide, or the
 * upright cut on phones) starts muted and fades in. Never with reduced motion or Save-Data; stops for Pause and while
 * the tab is hidden. The line under it ([data-cr-line], set by the look's hero) says one service, its price and the
 * day it comes back from the shop's own hours (counted from the next time the shop is open), and moves to the next service every seven seconds; it holds still when
 * motion is paused or reduced, and its day is always worked out on the visitor's day.
 */
import { lineFor } from "../../lib/crep.js";

const EVERY_MS = 7000, FADE_MS = 1250;

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const vid = /** @type {HTMLVideoElement|null} */ (root.querySelector("video[data-wide]"));
  const data = /** @type {any} */ (ctx.data).crep;
  if (!vid || !data) throw new Error("film markup or data missing");
  const nav = /** @type {Navigator & { connection?: { saveData?: boolean } }} */ (navigator);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || !!nav.connection?.saveData;
  const tall = matchMedia("(max-width: 820px)").matches;
  const paused = () => document.documentElement.dataset.motion === "paused";
  let loaded = false;
  const play = () => {
    if (document.hidden || still || paused()) return;
    if (!loaded) { loaded = true; vid.addEventListener("playing", () => vid.classList.add("on"), { once: true }); vid.src = (tall ? vid.dataset.tall : vid.dataset.wide) ?? ""; }
    vid.play().catch(() => { /* autoplay refused (low-power mode): the still stays */ });
  };

  // The line: today's answer for each service the shop lists for it.
  const line = /** @type {HTMLElement|null} */ (document.querySelector("[data-cr-line]"));
  const services = data.line.map((/** @type {string} */ id) => data.services.find((/** @type {any} */ s) => s.id === id)).filter(Boolean);
  let at = 0;
  const say = () => { if (line && services[at]) { const n = ctx.now(); line.textContent = lineFor(services[at], n.date, ctx.data.hours, n.minutes); } };
  say();
  /** @type {number|undefined} */ let timer;
  const turn = () => {
    if (!line || services.length < 2 || still || paused() || document.hidden) return;
    line.classList.add("is-out");
    setTimeout(() => { at = (at + 1) % services.length; say(); line.classList.remove("is-out"); }, FADE_MS);
  };
  const start = () => { clearInterval(timer); if (!still) timer = window.setInterval(turn, EVERY_MS); };

  if (still) return;
  if (document.readyState === "complete") play(); else addEventListener("load", () => play(), { once: true });
  start();
  document.addEventListener("visibilitychange", () => { if (document.hidden) vid.pause(); else if (loaded && !paused()) play(); });
  document.addEventListener("sf-motion", () => { if (paused()) vid.pause(); else play(); });
}
