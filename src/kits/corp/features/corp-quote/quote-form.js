// @ts-check
/**
 * The quote request's behaviour, shared by the quote page and the title block: choosing a service shows its questions;
 * sending builds the email (the service, the answers, how to reply) addressed to the person who quotes, and opens it.
 * The address is also written on the page, because some browsers don't open mail links. Files are attached by the
 * buyer in their own mail app: nothing is uploaded or stored.
 */
import { leadFor, mailHref } from "../../../../core/lib/route.js";
import { quoteBody } from "../../lib/corp.js";

/** @param {HTMLFormElement} form @param {any} cfg ctx.data.corp @returns {{ to: any } | null} */
export function wireQuote(form, cfg) {
  const to = leadFor(cfg.quote.to, cfg.contacts.subjects, cfg.contacts.people);
  if (!to) return null;
  const svc = /** @type {HTMLSelectElement|null} */ (form.querySelector("[data-qf-svc]"));
  const done = /** @type {HTMLElement|null} */ (form.querySelector("[data-qf-done]"));
  if (!svc || !done) return null;
  const groups = /** @type {HTMLElement[]} */ ([...form.querySelectorAll("[data-qf-asks]")]);
  const show = () => { for (const g of groups) g.hidden = g.dataset.qfAsks !== svc.value; };
  svc.addEventListener("change", show);
  show();
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const service = cfg.quote.services.find((/** @type {any} */ s) => s.id === svc.value);
    const group = groups.find((g) => !g.hidden);
    const answers = /** @type {HTMLInputElement[]} */ ([...(group?.querySelectorAll("[data-qf-ask]") ?? [])]).map((i) => ({ ask: i.dataset.qfAsk ?? "", answer: i.value }));
    const val = (/** @type {string} */ n) => /** @type {HTMLInputElement|null} */ (form.elements.namedItem(n))?.value ?? "";
    const body = quoteBody({ firm: cfg.firm, service: service?.name ?? "", answers, name: val("name"), company: val("company"), reach: val("reach") });
    const href = mailHref(to.email ?? "", `Quote request: ${service?.name ?? ""}`, body);
    done.hidden = false;
    done.textContent = `Your email opens addressed to ${to.name} (${to.role}), ${to.email}. Attach your drawing before you send it. `;
    const a = document.createElement("a");
    a.href = href; a.dataset.qfOpen = ""; a.textContent = "If it didn't open, open it here";
    done.append(a);
    location.href = href;
  });
  return { to };
}
