// @ts-check
/** Tap to measure: one dimension shows at a time; pressing a point shows its tag, pressing it again hides it. */

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const pts = /** @type {HTMLButtonElement[]} */ ([...root.querySelectorAll(".tm-pt")]);
  if (!pts.length) throw new Error("measure points missing");
  const tag = (/** @type {HTMLButtonElement} */ b) => /** @type {HTMLElement|null} */ (root.querySelector(`#${b.getAttribute("aria-controls")}`));
  for (const b of pts) b.addEventListener("click", () => {
    const open = b.getAttribute("aria-expanded") !== "true";
    for (const o of pts) { o.setAttribute("aria-expanded", "false"); const t = tag(o); if (t) t.hidden = true; }
    if (open) { b.setAttribute("aria-expanded", "true"); const t = tag(b); if (t) t.hidden = false; }
  });
}
