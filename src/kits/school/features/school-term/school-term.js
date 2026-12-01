// @ts-check
/**
 * The term card: re-worked on the day (a page built days ago may show a date as next that has passed) and one
 * calendar file of this term and the next two.
 */
import { currentTerm, laterTerms, termEvents, termProgress, nextEvent, weekLine, termsIcs, icsStamp } from "../../lib/school.js";

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
/** @param {string} d */
const short = (d) => { const x = new Date(`${d}T12:00:00Z`); return `${x.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })} ${x.getUTCDate()} ${x.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}`; };

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const data = /** @type {any} */ (ctx.data);
  const line = root.querySelector("[data-sc-term-line]"), bar = /** @type {HTMLElement|null} */ (root.querySelector("[data-sc-term-bar]")), rows = root.querySelector("[data-sc-term-rows]"), btn = root.querySelector("[data-sc-term-ics]");
  if (!data.terms || !line || !bar || !rows || !btn) throw new Error("term card markup or data missing");
  const today = ctx.now().date;
  const t = currentTerm(data.terms.items, today);
  if (!t) { root.hidden = true; return; }
  const list = termEvents(t, data.terms.oneOffs, data.terms.words);
  const nx = nextEvent(list, today);
  line.textContent = weekLine(t, list, today);
  bar.style.width = `${(termProgress(t, today).share * 100).toFixed(1)}%`;
  rows.innerHTML = list.map((r) => `<li class="${(r.end ?? r.date) < today ? "gone" : r === nx ? "next" : ""}"><time datetime="${r.date}">${short(r.date)}${r.end ? ` to ${short(r.end)}` : ""}</time><b>${esc(r.label)}</b>${r.note ? `<small>${esc(r.note)}</small>` : ""}</li>`).join("");
  btn.addEventListener("click", () => {
    const ics = termsIcs({ terms: [t, ...laterTerms(data.terms.items, t).slice(0, 2)], oneOffs: data.terms.oneOffs, words: data.terms.words, school: data.school, place: data.place, stamp: icsStamp(Date.now()) });
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: `${data.school.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-term-dates.ics` });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
}
