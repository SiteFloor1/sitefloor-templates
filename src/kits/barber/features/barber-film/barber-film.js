// @ts-check
/**
 * The shop on film: after the page has loaded, starts the loop and fades it in over the hero's still. Never plays with
 * "reduce motion" or data saver; pauses while the tab is hidden and for the Pause button (core.js motionPause).
 */

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const vid = /** @type {HTMLVideoElement|null} */ (root.querySelector("video[data-src]"));
  if (!vid) throw new Error("barber film markup missing");
  const nav = /** @type {Navigator & { connection?: { saveData?: boolean } }} */ (navigator);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || nav.connection?.saveData) return;
  const paused = () => document.documentElement.dataset.motion === "paused";
  let loaded = false;
  const play = () => {
    if (paused() || document.hidden) return;
    if (!loaded) {
      loaded = true;
      vid.addEventListener("playing", () => vid.classList.add("on"), { once: true });
      vid.src = vid.dataset.src ?? "";
    }
    vid.play().catch(() => { /* autoplay refused (e.g. low-power mode): the still stays */ });
  };
  if (document.readyState === "complete") play(); else addEventListener("load", play, { once: true });
  document.addEventListener("visibilitychange", () => { if (document.hidden) vid.pause(); else if (loaded) play(); });
  document.addEventListener("sf-motion", () => { if (paused()) vid.pause(); else if (document.readyState === "complete") play(); });
}
