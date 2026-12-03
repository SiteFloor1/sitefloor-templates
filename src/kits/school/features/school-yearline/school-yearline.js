// @ts-check
/**
 * The year line: from a date of birth, the year group and September for every entry point the school offers, the
 * school's deadlines for the chosen entry (past ones struck through) and one calendar file. England and Wales,
 * 1 September cut-off (src/kits/school/lib/admissions.js, unit-tested). The date never leaves the page.
 */
import { timeline, nextEntry, receptionYear, groupOn, groupName, timelineIcs, schoolYearOf } from "../../lib/admissions.js";
import { ukDate, MONTHS, isYmd } from "../../../../core/lib/diary.js";
import { icsStamp } from "../../lib/school.js";

/** @param {string} s */
const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const data = /** @type {any} */ (ctx.data);
  const [d, m, y] = ["[data-sc-d]", "[data-sc-m]", "[data-sc-y]"].map((s) => /** @type {HTMLSelectElement|null} */ (root.querySelector(s)));
  const answer = root.querySelector("[data-sc-answer]"), line = root.querySelector("[data-sc-line]"), dates = root.querySelector("[data-sc-dates]");
  if (!data.admissions || !d || !m || !y || !answer || !line || !dates) throw new Error("year line markup or data missing");
  const today = ctx.now().date;
  const thisYear = Number(today.slice(0, 4));
  for (let i = 1; i <= 31; i++) d.add(new Option(String(i), String(i)));
  MONTHS.forEach((name, i) => m.add(new Option(name, String(i + 1))));
  for (let i = thisYear - 17; i <= thisYear; i++) y.add(new Option(String(i), String(i)));
  // A first example: a child born in March who started Reception last September.
  d.value = "14"; m.value = "3"; y.value = String(schoolYearOf(today) - 5);
  const FROM = thisYear - 2, TO = thisYear + 16;
  const x = (/** @type {number} */ yr) => ((yr - FROM) / (TO - FROM)) * 100;
  /** @type {string|null} */ let chosen = null;

  const draw = () => {
    const p = (/** @type {number} */ n) => String(n).padStart(2, "0");
    let day = Number(d.value);
    while (day > 28 && !isYmd(`${y.value}-${p(Number(m.value))}-${p(day)}`)) day--;
    const dob = `${y.value}-${p(Number(m.value))}-${p(day)}`;
    const t = timeline({ dob, today, entries: data.admissions.entries });
    const r = receptionYear(dob), now = groupOn(dob, today), next = nextEntry(t);
    if (!chosen || !t.some((e) => e.id === chosen && !e.past)) chosen = (next ?? t[t.length - 1]).id;
    const e = /** @type {any} */ (t.find((v) => v.id === chosen));
    const nowWords = now === "too young" ? "Too young for school yet." : now === "left" ? "" : `${groupName(now)} now.`;
    answer.innerHTML = `Born ${esc(ukDate(dob, false))}. Reception, September ${r}. ${nowWords}<br>${e.past ? "Joined" : "Joining"} at ${esc(e.label)}: <b>${esc(e.groupName)}, ${esc(e.startWords)}.</b>`;
    const marks = [];
    const past = t.filter((v) => v.past);
    if (past.length) marks.push({ yr: Math.max(FROM, Number(past[past.length - 1].start.slice(0, 4))), cls: " past", html: `<span class="sc-was">${esc(past.map((v) => v.label).join(", "))} passed</span>` });
    for (const v of t) { const yr = Number(v.start.slice(0, 4)); if (!v.past && yr <= TO) marks.push({ yr, cls: v.id === chosen ? " on" : "", html: `<button type="button" data-id="${esc(v.id)}" aria-pressed="${v.id === chosen}">${esc(v.label)} · ${esc(v.groupName)}<i>${esc(v.startWords)}</i></button>` }); }
    let h = '<div class="sc-rule"></div>';
    for (let yr = FROM; yr <= TO; yr++) h += `<div class="sc-tick${yr % 2 ? " minor" : ""}" style="left:${x(yr)}%"></div>`;
    h += `<span class="sc-yend">${FROM}</span><span class="sc-yend r">${TO}</span>`;
    const a = Math.max(FROM, r - 1), b = Math.min(TO, r + 14);
    h += `<div class="sc-span" style="left:${x(a)}%;width:${Math.max(0, x(b) - x(a))}%"></div>`;
    marks.forEach((k, i) => { const edge = x(k.yr) < 8 ? " first" : x(k.yr) > 92 ? " last" : ""; h += `<div class="sc-ep${k.cls}${i % 2 ? " up" : " down"}${edge}" style="left:${x(k.yr)}%"><span class="sc-dot"></span><span class="sc-stem"></span><div class="sc-lab">${k.html}</div></div>`; });
    line.innerHTML = h;
    line.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => { chosen = /** @type {HTMLElement} */ (btn).dataset.id ?? null; draw(); }));
    const dl = e.deadlines.map((/** @type {any} */ v) => `<span class="${v.past ? "past" : ""}">${esc(v.label)} <strong>${esc(ukDate(v.date, false))}</strong>${v.past ? '<span class="sr-only"> (passed)</span>' : ""}</span>`).join("");
    const live = !e.past;
    dates.innerHTML = `<span>${esc(e.label)} entry</span>${dl}${live ? '<button type="button" class="sc-ics" data-sc-ics>Add these dates to your calendar</button>' : ""}`;
    dates.querySelector("[data-sc-ics]")?.addEventListener("click", () => {
      const ics = timelineIcs({ entry: e, school: data.school, place: data.place, stamp: icsStamp(Date.now()) });
      const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([ics], { type: "text/calendar" })), download: `${data.school.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${e.label.replace(/\W/g, "")}-entry.ics` });
      document.body.append(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
    });
  };
  for (const s of [d, m, y]) s.addEventListener("change", () => { chosen = null; draw(); });
  draw();
  // While the date boxes are on screen the look's phone bar steps aside, so it can never cover them.
  const dob = root.querySelector("[data-sc-dob]");
  // The phone bar steps aside only while the date boxes reach down into the strip it covers, so it never sits on them.
  const bar = /** @type {HTMLElement|null} */ (document.querySelector(".mbar"));
  if (dob && bar && "IntersectionObserver" in window) {
    /** @type {IntersectionObserver|null} */ let seen = null;
    const watch = () => {
      seen?.disconnect();
      const strip = Math.max(bar.offsetHeight, 56) + 8;
      seen = new IntersectionObserver(([e]) => document.body.classList.toggle("sc-dob-in-view", e.isIntersecting), { rootMargin: `-${Math.max(0, innerHeight - strip)}px 0px 0px 0px` });
      seen.observe(dob);
    };
    watch();
    addEventListener("resize", watch);
  }
}
