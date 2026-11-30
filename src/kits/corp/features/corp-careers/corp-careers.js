// @ts-check
/**
 * Careers: asks the provider (the firm's sheet; samples on a demo) for the open vacancies and lists them; each closes
 * after its closing day. A salary cell shows only when the firm gives a salary. A sheet that can't be read (the
 * provider gives null) keeps "Ask us about current vacancies"; a sheet with nothing open says so.
 */
import { longDate } from "../../lib/corp.js";
import { mailHref } from "../../../../core/lib/route.js";

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const cfg = /** @type {any} */ (ctx.data).corp, provider = ctx.providers.corpCareers;
  const list = root.querySelector("[data-ck-list]"), none = /** @type {HTMLElement|null} */ (root.querySelector("[data-ck-none]"));
  const ask = /** @type {HTMLElement|null} */ (root.querySelector("[data-ck-ask]"));
  const tpl = /** @type {HTMLTemplateElement|null} */ (root.querySelector("template[data-ck-row]"));
  if (!cfg?.careers || !provider || !list || !none || !ask || !tpl) throw new Error("careers markup or provider missing");
  const today = ctx.now().date;
  (async () => { try { return await provider.load(ctx, today); } catch { return null; } })().then((/** @type {any[]|null} */ jobs) => {
    /** @type {HTMLElement} */ (root).dataset.ckState = jobs ? "ready" : "unread";
    if (!jobs) return; // couldn't read the sheet: keep "Ask us about current vacancies"
    ask.hidden = true;
    for (const j of jobs) {
      const li = /** @type {HTMLElement} */ (tpl.content.firstElementChild?.cloneNode(true));
      const set = (/** @type {string} */ k, /** @type {string} */ v) => { const el = li.querySelector(`[data-ck-${k}]`); if (el) el.textContent = v; };
      set("title", j.title); set("type", j.type); set("place", j.place); set("closes", longDate(j.closes)); set("line", j.line);
      if (j.salary) set("salary", j.salary); else li.querySelector("[data-ck-salary-cell]")?.remove();
      const a = /** @type {HTMLAnchorElement|null} */ (li.querySelector("[data-ck-apply]"));
      if (a) a.href = mailHref(cfg.careers.apply, `Application: ${j.title}`, `Dear ${cfg.firm},\n\nI'd like to apply for ${j.title}. My CV is attached.\n`);
      list.append(li);
    }
    none.hidden = jobs.length > 0;
  });
}
