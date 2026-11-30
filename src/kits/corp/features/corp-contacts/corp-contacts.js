// @ts-check
/** Routed enquiry: shows only the person who handles the subject chosen (all of them show without JavaScript). */

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const radios = /** @type {HTMLInputElement[]} */ ([...root.querySelectorAll("[data-cc-subject]")]);
  const people = /** @type {HTMLElement[]} */ ([...root.querySelectorAll("[data-cc-who]")]);
  if (!radios.length || people.length !== radios.length) throw new Error("contacts markup missing");
  const show = () => {
    const id = radios.find((r) => r.checked)?.value ?? radios[0].value;
    for (const p of people) p.hidden = p.dataset.ccWho !== id;
  };
  for (const r of radios) r.addEventListener("change", show);
  show();
}
