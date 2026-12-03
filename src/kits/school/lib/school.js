// @ts-check
/**
 * The school kit's term card (SCH-3), open mornings (SCH-1) and coach finder: pure functions, no DOM.
 * Every date, time, route and fare comes from the school's site.json; nothing here invents one.
 * Days are calendar days (YYYY-MM-DD) handled in UTC, so a clock change never moves one.
 */
import { addDaysYmd, daysBetween, ukDate } from "../../../core/lib/diary.js";

/** @typedef {{ id: string, name: string, starts: string, ends: string, halfTermFrom?: string, halfTermTo?: string, exeatFrom?: string, exeatTo?: string, openMorning?: string, carols?: string }} Term */
/** @typedef {{ id: string, label: string, date: string, note?: string }} OneOff */
/** @typedef {{ date: string, end?: string, label: string, note?: string }} TermEvent */

/** The school's terms in date order. @param {Term[]} terms */
export const byStart = (terms) => [...terms].sort((a, b) => a.starts.localeCompare(b.starts));

/** The term the card shows: the one running today, else the next to start; null when every term is over. @param {Term[]} terms @param {string} today */
export const currentTerm = (terms, today) => byStart(terms).find((t) => t.ends >= today) ?? null;

/** Terms that start after `term` ends, in order (the card names the next two). @param {Term[]} terms @param {Term} term */
export const laterTerms = (terms, term) => byStart(terms).filter((t) => t.starts > term.ends);

/**
 * A term's dates as rows, in date order: its start, half term, exeat, open morning, carol service and end, plus any
 * one-off visit date that falls inside it. `words` gives the school's wording for each kind (labels and notes).
 * @param {Term} t
 * @param {OneOff[]} oneOffs
 * @param {{ [kind: string]: { label: string, note?: string } }} words
 * @returns {TermEvent[]}
 */
export function termEvents(t, oneOffs, words) {
  /** @param {string} kind @param {string|undefined} date @param {string} [end] */
  const row = (kind, date, end) => (date && words[kind] ? [{ date, ...(end ? { end } : {}), label: words[kind].label, ...(words[kind].note ? { note: words[kind].note } : {}) }] : []);
  return [
    ...row("starts", t.starts), ...row("halfTerm", t.halfTermFrom, t.halfTermTo), ...row("exeat", t.exeatFrom, t.exeatTo),
    ...row("openMorning", t.openMorning), ...row("carols", t.carols), ...row("ends", t.ends),
    ...oneOffs.filter((o) => o.date >= t.starts && o.date <= t.ends).map((o) => ({ date: o.date, label: o.label, ...(o.note ? { note: o.note } : {}) })),
  ].sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Where today sits in a term: the share of the term gone (0 to 1), the week (1-based) and the number of weeks; before
 * the term starts, week is 0.
 * @param {Term} t @param {string} today
 */
export function termProgress(t, today) {
  const len = Math.max(1, daysBetween(t.starts, t.ends));
  const gone = daysBetween(t.starts, today);
  const weeks = Math.ceil((len + 1) / 7);
  return { share: Math.min(1, Math.max(0, gone / len)), week: gone < 0 ? 0 : Math.min(weeks, Math.floor(gone / 7) + 1), weeks };
}

/** The next row not yet over (a range counts until its last day). @param {TermEvent[]} rows @param {string} today */
export const nextEvent = (rows, today) => rows.find((r) => (r.end ?? r.date) >= today) ?? null;

/**
 * The card's one line: "Week 13 of 15. Sixth Form morning in 5 days." Before the term: "Begins Wednesday 2 September 2026."
 * @param {Term} t @param {TermEvent[]} rows @param {string} today
 */
export function weekLine(t, rows, today) {
  if (today < t.starts) return `Begins ${ukDate(t.starts)}.`;
  const p = termProgress(t, today);
  const nx = nextEvent(rows, today);
  if (!nx) return `Week ${p.week} of ${p.weeks}.`;
  const d = daysBetween(today, nx.date);
  const when = nx.date <= today ? (nx.end && nx.end > today ? "now" : "today") : d === 1 ? "tomorrow" : `in ${d} days`;
  return `Week ${p.week} of ${p.weeks}. ${nx.label} ${when}.`;
}

/** The next open morning across every term, on or after today; null when none is set. @param {Term[]} terms @param {string} today */
export const nextOpenMorning = (terms, today) => byStart(terms).map((t) => t.openMorning).filter((d) => d && d >= today).sort()[0] ?? null;

/** @param {string} s */
const icsText = (s) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/**
 * One calendar file with the given terms' dates (all-day events; a range runs to its last day).
 * @param {{ terms: Term[], oneOffs: OneOff[], words: { [kind: string]: { label: string, note?: string } }, school: string, place: string, stamp: string }} o
 */
export function termsIcs(o) {
  const slug = o.school.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", `PRODID:-//Sitefloor//${icsText(o.school)} term dates//EN`, "CALSCALE:GREGORIAN"];
  for (const t of o.terms) {
    termEvents(t, o.oneOffs, o.words).forEach((r, i) => lines.push(
      "BEGIN:VEVENT", `UID:${t.id}-${i}-${r.date}@${slug}`, `DTSTAMP:${o.stamp}`,
      `DTSTART;VALUE=DATE:${r.date.replace(/-/g, "")}`, `DTEND;VALUE=DATE:${addDaysYmd(r.end ?? r.date, 1).replace(/-/g, "")}`,
      `SUMMARY:${icsText(`${r.label} (${t.name}) · ${o.school}`)}`, ...(r.note ? [`DESCRIPTION:${icsText(r.note)}`] : []),
      `LOCATION:${icsText(o.place)}`, "END:VEVENT",
    ));
  }
  return [...lines, "END:VCALENDAR"].join("\r\n") + "\r\n";
}

/** "20261129T021700Z" for a time in ms. @param {number} ms */
export const icsStamp = (ms) => new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
