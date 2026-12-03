// @ts-check
/**
 * The packing slip. If the visitor built an order on this visit, the work line starts with it (kept in the tab's
 * session only); everything can be typed over. "Print the slip" prints the slip alone. Nothing is stored or sent.
 */
/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const work = /** @type {HTMLInputElement|null} */ (root.querySelector("[data-cr-slip-work]")), print = root.querySelector("[data-cr-print]");
  if (!work || !print) throw new Error("slip markup missing");
  try {
    const o = JSON.parse(sessionStorage.getItem("crep-order") ?? "null");
    if (o && Array.isArray(o.work) && o.work.length) work.value = `${o.upper}: ${o.work.join(", ")}${o.total ? ` (${o.total})` : ""}`.slice(0, 120);
  } catch { /* no saved order: the line starts empty */ }
  print.addEventListener("click", () => {
    document.body.classList.add("cr-printing");
    addEventListener("afterprint", () => document.body.classList.remove("cr-printing"), { once: true });
    window.print();
  });
}
