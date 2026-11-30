// @ts-check
/**
 * Routed enquiries, shared by any trade that sends a first message to a named person: who leads a subject, and a
 * mailto: link any mail app opens pre-filled. Pure, so it is tested without a page. Moved here from the law kit
 * (28 Nov 2026) so the corporate kit routes the same way; the law kit re-exports both from its own lib/route.js.
 */

/** @typedef {{ id: string, name: string, role: string, email?: string, phone?: string }} Person */
/** @typedef {{ id: string, name: string, lead: string }} Area */

/** The person who leads a subject (a practice area, a service, an enquiry type). @param {string} areaId @param {Area[]} areas @param {Person[]} people */
export function leadFor(areaId, areas, people) {
  const area = areas.find((a) => a.id === areaId);
  return area ? people.find((p) => p.id === area.lead) ?? null : null;
}

/** mailto: with a subject and body, encoded so any mail app opens it pre-filled. @param {string} to @param {string} subject @param {string} body */
export const mailHref = (to, subject, body) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
