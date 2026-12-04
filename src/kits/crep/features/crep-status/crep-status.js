// @ts-check
/**
 * Where's my pair. The visitor types the order number from the shop's WhatsApp; the answer comes from the shop's own
 * sheet (simulated on a demo). Found: the shop's note (or the stage), when it was updated, the pair, the work and the
 * day it's ready, and the stage marked in the list. Unknown, stale or unreadable: one plain sentence, no stage. An
 * order number in the address (status#D-2418) opens straight away; on a demo the example does.
 */
import { normaliseOrder, updatedWords } from "../../lib/status.js";

/** @typedef {{ load: (ctx: import("../../../../core/js/core.js").Ctx, code: string) => Promise<import("../../lib/status.js").Lookup> }} StatusProvider */

const SAY = {
  unknown: "That number isn't on our list. Check the WhatsApp we sent, or message us.",
  stale: "We haven't updated this one for a while. Message us and we'll tell you where it is.",
  unreadable: "We can't show this right now. Message us and we'll tell you where it is.",
};

/** @type {import("../../../../core/js/core.js").FeatureInit} */
export function init(root, ctx) {
  const cfg = /** @type {any} */ (ctx.data).crep?.status;
  const provider = /** @type {StatusProvider|null} */ (ctx.providers.crepStatus);
  const q = (/** @type {string} */ s) => /** @type {HTMLElement} */ (root.querySelector(s));
  const form = q("[data-cr-form]"), input = /** @type {HTMLInputElement} */ (q("[data-cr-order]")), say = q("[data-cr-say]"), when = q("[data-cr-when]"), facts = q("[data-cr-facts]");
  if (!cfg || !provider || !form || !input || !say || !facts) throw new Error("order status markup or data missing");
  const stages = /** @type {HTMLElement[]} */ ([...root.querySelectorAll("[data-cr-stage]")]);
  const mark = (/** @type {string} */ id) => {
    const at = cfg.stages.findIndex((/** @type {any} */ s) => s.id === id);
    stages.forEach((li, i) => { li.className = at < 0 ? "" : i < at ? "is-done" : i === at ? "is-now" : ""; if (i === at) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
  };
  const open = async (/** @type {string} */ raw) => {
    const code = normaliseOrder(raw);
    if (!code) return;
    input.value = code;
    say.textContent = "Looking…";
    const r = await provider.load(ctx, code).catch(() => /** @type {const} */ ({ ok: false, reason: "unreadable" }));
    if (!r.ok) { mark(""); facts.hidden = true; when.textContent = " "; say.textContent = SAY[r.reason]; return; }
    const p = r.pair;
    mark(p.stage);
    say.textContent = p.note || `${p.stageName}.`;
    when.textContent = `${updatedWords(p.updated, Date.now())}${cfg.example === code ? ". An example for the demo." : ""}`;
    q("[data-cr-pair]").textContent = p.pair || "—";
    q("[data-cr-work]").textContent = p.work || "—";
    q("[data-cr-ready]").textContent = p.ready || "We'll message you";
    facts.hidden = false;
  };
  form.addEventListener("submit", (e) => { e.preventDefault(); open(input.value); });
  const fromHash = normaliseOrder(decodeURIComponent(location.hash.slice(1)));
  if (fromHash) open(fromHash); else if (cfg.example) open(cfg.example);
}
