// @ts-check
/** The school coach: tapping a town shows that route's pick-up times, the arrival at school and the termly fare. */

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const data = /** @type {any} */ (ctx.data);
  const towns = root.querySelector("[data-sc-towns]"), big = root.querySelector("[data-sc-coach-big]"), stops = root.querySelector("[data-sc-stops]"), fare = root.querySelector("[data-sc-fare]");
  if (!data.coaches || !towns || !big || !stops) throw new Error("coach markup or data missing");
  const buttons = [...towns.querySelectorAll("button")];
  const show = (/** @type {number} */ i) => {
    const r = data.coaches.routes[i];
    buttons.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j)));
    big.innerHTML = `${esc(r.stops[0].time)} <i>${esc(r.stops[0].name)}, ${esc(r.town)}</i>`;
    stops.innerHTML = [...r.stops.map((/** @type {any} */ s) => `<li><time>${esc(s.time)}</time><span>${esc(s.name)}</span></li>`), `<li class="end"><time>${esc(r.arrive)}</time><span>${esc(data.school)}</span></li>`].join("");
    if (fare) fare.textContent = r.fare ?? "";
  };
  buttons.forEach((b, i) => b.addEventListener("click", () => show(i)));
}
