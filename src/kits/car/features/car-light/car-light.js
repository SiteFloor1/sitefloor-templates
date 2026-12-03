// @ts-check
/**
 * In your light: a frame in the strip picks the light. Its large picture loads the first time it's wanted (or when
 * the frame is pointed at or focused), then fades in over the one showing; the caption follows.
 */

/** Gives an image its real source if it only has a deferred one. @param {HTMLImageElement} img */
export function load(img) {
  if (img.dataset.src) {
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src; delete img.dataset.srcset;
  }
  return img.decode ? img.decode().catch(() => undefined) : Promise.resolve();
}

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root) {
  const strip = /** @type {HTMLElement|null} */ (root.querySelector("[data-lt-strip]"));
  const label = root.querySelector("[data-lt-label]"), note = root.querySelector("[data-lt-note]");
  if (!strip || !label || !note) throw new Error("in-your-light markup missing");
  const lab = label, nt = note;
  const frames = /** @type {HTMLButtonElement[]} */ ([...strip.querySelectorAll("[data-lt]")]);
  /** @param {string} id */
  const big = (id) => /** @type {HTMLImageElement} */ (root.querySelector(`[data-lt-big="${id}"]`));
  let want = frames[0]?.dataset.lt ?? "";
  /** @param {HTMLButtonElement} b */
  async function pick(b) {
    const id = b.dataset.lt ?? "";
    if (id === want) return;
    want = id;
    frames.forEach((f) => f.setAttribute("aria-pressed", String(f === b)));
    lab.textContent = b.dataset.label ?? ""; nt.textContent = b.dataset.note ?? "";
    const img = big(id);
    await load(img);
    if (want !== id) return; // another light was picked while this one loaded
    for (const f of frames) {
      const other = big(f.dataset.lt ?? "");
      const on = other === img;
      other.classList.toggle("is-on", on);
      other.setAttribute("aria-hidden", String(!on));
    }
  }
  for (const b of frames) {
    b.addEventListener("click", () => { pick(b); });
    const warm = () => { load(big(b.dataset.lt ?? "")); };
    b.addEventListener("pointerenter", warm, { once: true });
    b.addEventListener("focus", warm, { once: true });
  }
  strip.hidden = false;
}
