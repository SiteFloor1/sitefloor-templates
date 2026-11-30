// @ts-check
/**
 * The audit-visit pass: the chosen day (today or later) as a calendar file, made in the browser: one all-day event at
 * the site's address with the rules for visitors and the host in it. Nothing is sent or stored.
 */
import { visitIcs, isYmd } from "../../lib/corp.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const cfg = /** @type {any} */ (ctx.data).corp;
  const form = /** @type {HTMLFormElement|null} */ (root.querySelector("[data-cv-form]"));
  const date = /** @type {HTMLInputElement|null} */ (root.querySelector("[data-cv-date]"));
  const done = /** @type {HTMLElement|null} */ (root.querySelector("[data-cv-done]"));
  if (!cfg?.visit || !form || !date || !done) throw new Error("visit pass markup missing");
  const today = ctx.now().date;
  date.min = today;
  const host = cfg.contacts?.people?.find((/** @type {any} */ p) => p.id === cfg.visit.contact);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isYmd(date.value) || date.value < today) { date.setCustomValidity("Choose today or a later day."); date.reportValidity(); return; }
    date.setCustomValidity("");
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    const ics = visitIcs({ date: date.value, firm: cfg.firm, place: cfg.visit.place, rules: cfg.visit.rules, contact: host ? `${host.name}, ${host.role}${host.phone ? `, ${host.phone}` : ""}` : cfg.firm, stamp });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url; a.download = `visit-${date.value}.ics`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    done.hidden = false;
    done.textContent = "Saved as a calendar file. Open it to add the visit, with the site rules, to your calendar.";
  });
}
