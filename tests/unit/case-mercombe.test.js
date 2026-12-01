// The Mercombe case study's honours board says what the Mercombe demo says, on every day: its rules block is lifted out
// of case-studies/mercombe/index.html and compared with the demo's own date roll (src/demo/dates.js) and the school
// kit's rules (school.js, admissions.js) from 1 December 2026 to 1 March 2033, two 29 Februaries included.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rollDemoDates } from "../../src/demo/dates.js";
import { currentTerm, termEvents, weekLine, nextOpenMorning } from "../../src/kits/school/lib/school.js";
import { timeline, nextEntry, groupOn, groupName } from "../../src/kits/school/lib/admissions.js";
import { addDaysYmd } from "../../src/core/lib/diary.js";

const html = readFileSync("case-studies/mercombe/index.html", "utf8");
const block = html.slice(html.indexOf("// board rules: start"), html.indexOf("// board rules: end"));
const BOARD = new Function(`${block}; return BOARD;`)();
const demo = JSON.parse(readFileSync("sites/demos/school/site.json", "utf8"));
const FROM = "2026-12-01", TO = "2033-03-01";

test("the board's data is the demo's: terms, term words, open days and every entry point with all its deadlines", () => {
  assert.deepEqual(BOARD.data.TERMS, demo.schoolTerms.items);
  assert.deepEqual(BOARD.data.WORDS, Object.fromEntries(Object.entries(demo.schoolTerms.words).map(([k, v]) => [k, /** @type {any} */ (v).label])));
  assert.deepEqual(BOARD.data.ONE_OFFS, demo.openDays.items.map((/** @type {any} */ o) => ({ id: o.id, label: o.label, date: o.date })));
  assert.deepEqual(BOARD.data.ENTRIES, demo.admissions.entries.map((/** @type {any} */ e) => ({
    id: e.id, label: e.label, yearGroup: e.yearGroup,
    deadlines: e.deadlines.map((/** @type {any} */ d) => ({ id: d.id, label: d.label, day: d.day, month: d.month, yearsBefore: d.yearsBefore })),
  })));
});

test("every day to 2033, the term line and the next open morning match the demo's", () => {
  let days = 0;
  for (let on = FROM; on <= TO; on = addDaysYmd(on, 1), days++) {
    const site = rollDemoDates(demo, on);
    const t = currentTerm(site.schoolTerms.items, on);
    assert.ok(t, `${on}: no current term in the demo`);
    const want = weekLine(t, termEvents(t, site.openDays.items, site.schoolTerms.words), on);
    assert.deepEqual(BOARD.term(on) && { name: BOARD.term(on).name, line: BOARD.term(on).line }, { name: t.name, line: want }, on);
    assert.equal(BOARD.openMorning(on), nextOpenMorning(site.schoolTerms.items, on), `${on} open morning`);
  }
  assert.ok(days > 2280);
});

test("on the 1st and 15th of every month to 2033, every birth month of 17 years gives the demo's year group, entry point and next date", () => {
  for (let on = FROM; on <= TO; on = addDaysYmd(on, 1)) {
    if (!["01", "15"].includes(on.slice(8, 10))) continue;
    const thisYear = Number(on.slice(0, 4));
    for (let y = thisYear - 18; y <= thisYear - 2; y++) {
      for (let m = 1; m <= 12; m++) {
        const dob = `${y}-${String(m).padStart(2, "0")}-01`, at = `${on} born ${dob}`;
        const line = timeline({ dob, today: on, entries: demo.admissions.entries });
        const next = nextEntry(line), g = groupOn(dob, on), c = BOARD.child(on, y, m);
        assert.equal(c.now, typeof g === "number" ? groupName(g) : g, `${at} year group`);
        assert.equal(c.next?.id ?? null, next?.id ?? null, `${at} entry`);
        if (!next) continue;
        assert.equal(c.next.group, next.groupName, `${at} group`);
        assert.equal(`September ${c.next.year}`, next.startWords, `${at} September`);
        const d = next.deadlines.find((x) => !x.past) ?? null;
        assert.deepEqual(c.deadline && { label: c.deadline.label, date: c.deadline.date }, d && { label: d.label, date: d.date }, `${at} next date`);
      }
    }
  }
});
