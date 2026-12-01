// @ts-check
import { test } from "node:test";
import assert from "node:assert/strict";
import { currentTerm, laterTerms, termEvents, termProgress, nextEvent, weekLine, nextOpenMorning, termsIcs, icsStamp } from "../../src/kits/school/lib/school.js";

const TERMS = [
  { id: "lent", name: "Lent Term", starts: "2027-01-06", halfTermFrom: "2027-02-12", halfTermTo: "2027-02-21", openMorning: "2027-02-27", ends: "2027-03-26" },
  { id: "michaelmas", name: "Michaelmas Term", starts: "2026-09-02", halfTermFrom: "2026-10-16", halfTermTo: "2026-11-01", exeatFrom: "2026-10-02", exeatTo: "2026-10-05", openMorning: "2026-11-14", carols: "2026-12-10", ends: "2026-12-11" },
];
const WORDS = { starts: { label: "Term begins", note: "Boarders return the evening before" }, halfTerm: { label: "Half term" }, exeat: { label: "Exeat weekend" }, openMorning: { label: "Open morning" }, carols: { label: "Carol service" }, ends: { label: "Term ends" } };
const ONE = [{ id: "sixth", label: "Sixth Form morning", date: "2026-12-04" }, { id: "x", label: "Elsewhere", date: "2027-05-01" }];

test("the card shows the running term, then the next to start; null once all are over", () => {
  assert.equal(currentTerm(TERMS, "2026-11-29")?.id, "michaelmas");
  assert.equal(currentTerm(TERMS, "2026-12-12")?.id, "lent");
  assert.equal(currentTerm(TERMS, "2027-03-27"), null);
  assert.deepEqual(laterTerms(TERMS, TERMS[1]).map((t) => t.id), ["lent"]);
});

test("a term's rows are in date order, include its one-offs only, and skip kinds the school hasn't worded", () => {
  const rows = termEvents(TERMS[1], ONE, WORDS);
  assert.deepEqual(rows.map((r) => r.label), ["Term begins", "Exeat weekend", "Half term", "Open morning", "Sixth Form morning", "Carol service", "Term ends"]);
  assert.equal(rows[1].end, "2026-10-05");
  assert.equal(rows[0].note, "Boarders return the evening before");
  assert.equal(termEvents(TERMS[1], [], { ends: { label: "Ends" } }).length, 1);
});

test("progress, the next row and the week line", () => {
  const rows = termEvents(TERMS[1], ONE, WORDS);
  assert.deepEqual(termProgress(TERMS[1], "2026-11-29"), { share: 88 / 100, week: 13, weeks: 15 });
  assert.equal(nextEvent(rows, "2026-11-29")?.label, "Sixth Form morning");
  assert.equal(weekLine(TERMS[1], rows, "2026-11-29"), "Week 13 of 15. Sixth Form morning in 5 days.");
  assert.equal(weekLine(TERMS[1], rows, "2026-12-03"), "Week 14 of 15. Sixth Form morning tomorrow.");
  assert.equal(weekLine(TERMS[1], rows, "2026-10-17"), "Week 7 of 15. Half term now.");
  assert.equal(weekLine(TERMS[1], rows, "2026-12-11"), "Week 15 of 15. Term ends today.");
  assert.equal(weekLine(TERMS[0], termEvents(TERMS[0], [], WORDS), "2026-12-20"), "Begins Wednesday 6 January 2027.");
  assert.equal(termProgress(TERMS[0], "2026-12-20").week, 0);
});

test("the next open morning is the soonest on or after today", () => {
  assert.equal(nextOpenMorning(TERMS, "2026-11-14"), "2026-11-14");
  assert.equal(nextOpenMorning(TERMS, "2026-11-29"), "2027-02-27");
  assert.equal(nextOpenMorning(TERMS, "2027-03-01"), null);
});

test("the calendar file lists every row of the given terms, ranges to their last day", () => {
  const ics = termsIcs({ terms: [TERMS[1]], oneOffs: ONE, words: WORDS, school: "Mercombe", place: "Mercombe, Somerset", stamp: icsStamp(Date.UTC(2026, 10, 29, 2, 17)) });
  assert.ok(ics.startsWith("BEGIN:VCALENDAR\r\n") && ics.endsWith("END:VCALENDAR\r\n"));
  assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 7);
  assert.ok(ics.includes("DTSTART;VALUE=DATE:20261002\r\nDTEND;VALUE=DATE:20261006"));
  assert.ok(ics.includes("DTSTAMP:20261129T021700Z"));
  assert.ok(ics.includes("LOCATION:Mercombe\\, Somerset"));
});
