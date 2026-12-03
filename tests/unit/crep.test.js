// Crep kit sums: a price by material, the day a pair comes back counted in the shop's open days, the line under the
// film, the builder's sentence and WhatsApp order, and the order-status lookup that fails closed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { priceFor, lowest, priceWords, backBy, dayWords, lineFor, quote, listWords, quoteWords, orderMessage } from "../../src/kits/crep/lib/crep.js";
import { normaliseOrder, pairFromCsv, updatedWords } from "../../src/kits/crep/lib/status.js";

// Closed Sunday and Monday.
const hours = { timezone: "Europe/London", weekly: { mon: [], tue: [["10:00", "18:00"]], wed: [["10:00", "18:00"]], thu: [["10:00", "18:00"]], fri: [["10:00", "18:00"]], sat: [["10:00", "17:00"]], sun: [] }, exceptions: [] };
const clean = { id: "deep-clean", name: "Deep clean", plural: "Deep cleans", days: 3, prices: { leather: 25, suede: 32 } };
const redye = { id: "redye", name: "Suede re-dye", days: 5, prices: { suede: 30 } };
const repaint = { id: "repaint", name: "Repaint", plural: "Repaints", days: 7, from: true, prices: { leather: 60 } };
const services = [clean, redye, repaint];
const suede = { id: "suede", name: "Suede" }, leather = { id: "leather", name: "Leather" };

test("a price is the shop's figure for that material, or nothing", () => {
  assert.equal(priceFor(clean, "suede"), 32);
  assert.equal(priceFor(redye, "leather"), null);
  assert.deepEqual(lowest(clean), { price: 25, from: true });
  assert.deepEqual(lowest(redye), { price: 30, from: false });
  assert.deepEqual(lowest(repaint), { price: 60, from: true });
  assert.equal(priceWords(60, true), "from £60");
});

test("back by counts the shop's open days, never a closed one", () => {
  // Thursday 3 Dec 2026: Fri, Sat, (Sun and Mon closed), Tue.
  assert.equal(backBy("2026-12-03", 3, hours), "2026-12-08");
  assert.equal(backBy("2026-12-05", 1, hours), "2026-12-08");
  assert.equal(backBy("2026-12-03", 7, hours), "2026-12-12");
  assert.equal(dayWords("2026-12-08", "2026-12-03"), "Tuesday");
  assert.equal(dayWords("2026-12-12", "2026-12-03"), "Saturday 12 Dec");
});

test("the line under the film says the service, its lowest price and the day", () => {
  assert.equal(lineFor(repaint, "2026-12-03", hours), "Repaints, from £60. Back by Saturday 12 Dec.");
  assert.equal(lineFor(redye, "2026-12-03", hours), "Suede re-dye, £30. Back by Thursday 10 Dec.");
  assert.equal(lineFor({ ...clean, prices: {} }, "2026-12-03", hours), "");
});

test("the builder adds what's chosen, skips what the shop doesn't do on that material and takes the longest job", () => {
  const q = quote(services, "suede", ["deep-clean", "redye", "repaint"]);
  assert.deepEqual(q.items.map((i) => i.id), ["deep-clean", "redye"]);
  assert.equal(q.total, 62); assert.equal(q.days, 5); assert.equal(q.from, false);
  assert.equal(quoteWords(suede, q, "2026-12-03", hours), "Suede, deep clean and suede re-dye: £62. Back by Thursday 10 Dec.");
  assert.equal(quoteWords(suede, quote(services, "suede", []), "2026-12-03", hours), "Suede. Tap what they need.");
  assert.equal(quote(services, "leather", ["repaint"]).from, true);
  assert.equal(listWords(["Deep clean", "Suede re-dye", "Protection"]), "Deep clean, suede re-dye and protection");
});

test("the WhatsApp order lists the material, each job with its price, the total and how it arrives", () => {
  const msg = orderMessage("Hi, I'd like to book a pair in.", leather, quote(services, "leather", ["deep-clean", "repaint"]), "I'll drop them off");
  assert.equal(msg, "Hi, I'd like to book a pair in.\nUpper: Leather\n- Deep clean: £25\n- Repaint: from £60\nTotal: from £85\nI'll drop them off.");
});

const stages = [{ id: "arrived", name: "Arrived" }, { id: "drying", name: "Drying" }, { id: "ready", name: "Ready" }];
const now = Date.parse("2026-12-03T12:00:00Z");
const sheet = (/** @type {string} */ row) => `order,pair,work,stage,note,ready,updated_at\n${row}`;

test("an order is found by its number, however it's typed", () => {
  assert.equal(normaliseOrder(" d-2418 "), "D-2418");
  const r = pairFromCsv(sheet('D-2418,"Grey suede, UK 8","Deep clean, re-dye",drying,Drying until tomorrow.,Friday,2026-12-03 11:20'), "d-2418", now, "Europe/London", 48, stages);
  assert.equal(r.ok, true);
  if (r.ok) { assert.equal(r.pair.stageName, "Drying"); assert.equal(r.pair.pair, "Grey suede, UK 8"); assert.equal(r.pair.ready, "Friday"); }
});

test("order status fails closed: unknown, stale, a stage the site doesn't know, or a sheet it can't read", () => {
  const row = "D-2418,Grey suede,Deep clean,drying,,Friday,";
  assert.deepEqual(pairFromCsv(sheet(`${row}2026-12-03 11:20`), "D-9999", now, "Europe/London", 48, stages), { ok: false, reason: "unknown" });
  assert.deepEqual(pairFromCsv(sheet(`${row}2026-11-20 11:20`), "D-2418", now, "Europe/London", 48, stages), { ok: false, reason: "stale" });
  assert.deepEqual(pairFromCsv(sheet(`${row}sometime`), "D-2418", now, "Europe/London", 48, stages), { ok: false, reason: "unreadable" });
  assert.deepEqual(pairFromCsv(sheet("D-2418,Grey suede,Deep clean,polishing,,Friday,2026-12-03 11:20"), "D-2418", now, "Europe/London", 48, stages), { ok: false, reason: "unreadable" });
  assert.deepEqual(pairFromCsv("name,stage\nx,drying", "D-2418", now, "Europe/London", 48, stages), { ok: false, reason: "unreadable" });
  assert.deepEqual(pairFromCsv("<html>Sign in</html>", "D-2418", now, "Europe/London", 48, stages), { ok: false, reason: "unreadable" });
});

test("when it was updated, in words", () => {
  assert.equal(updatedWords(now - 30_000, now), "Updated just now");
  assert.equal(updatedWords(now - 25 * 60_000, now), "Updated 25 minutes ago");
  assert.equal(updatedWords(now - 3 * 3600_000, now), "Updated 3 hours ago");
  assert.equal(updatedWords(now - 30 * 3600_000, now), "Updated yesterday");
});
