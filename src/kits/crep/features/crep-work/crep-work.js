// @ts-check
/**
 * Our work. Each clip is a still until the visitor taps it; then the film loads and plays muted in its place, and the
 * button says Stop. Starting one stops the others. Nothing plays by itself, so reduced motion needs no special case.
 */
/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const buttons = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll("[data-cr-clip]")]);
  if (!buttons.length) throw new Error("work clips missing");
  /** @param {HTMLButtonElement} b @param {boolean} on */
  const set = (b, on) => {
    let v = b.querySelector("video");
    const label = b.querySelector(".cr-clip-s");
    if (on && !v) { v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.src = b.dataset.src ?? ""; b.insertBefore(v, label); }
    if (v) { if (on) v.play().catch(() => { /* the still stays */ }); else v.pause(); v.hidden = !on; }
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", `${on ? "Stop" : "Play"}: ${b.querySelector("img")?.alt ?? "clip"}`);
    if (label) label.textContent = on ? "Stop" : "Play";
  };
  buttons.forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    buttons.forEach((x) => { if (x !== b && x.getAttribute("aria-pressed") === "true") set(x, false); });
    set(b, on);
  }));
}
