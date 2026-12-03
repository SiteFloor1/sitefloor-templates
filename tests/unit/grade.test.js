import { test } from "node:test";
import assert from "node:assert/strict";
import { readFade, GRADES, START } from "../../src/kits/barber/lib/grade.js";

const services = [
  { id: "skin", name: "Skin fade", price: 22, minutes: 40 },
  { id: "taper", name: "Taper fade", price: 20, minutes: 35 },
];
const guide = { skin: { service: "skin", barbers: ["Kofi", "Rio"] }, taper: { service: "taper", barbers: ["Danny"] } };

test("skin to a 2 is a skin fade at the shop's price and time", () => {
  const r = readFade(...START, guide, services);
  assert.equal(r.title, "Skin to a 2");
  assert.equal(r.kind, "skin");
  assert.equal(r.ask, "Ask for a skin fade: skin at the neck, blended up to a 2, longer on top.");
  assert.equal(r.facts, "40 minutes, £22. Kofi and Rio cut the most of these.");
  assert.match(r.message, /skin fade, skin to a 2 \(Skin fade\)/);
});

test("the ends can be picked in either order", () => {
  assert.deepEqual(readFade(5, 0, guide, services), readFade(0, 5, guide, services));
});

test("a zero at the neck is still the skin fade service; a half or more is a taper", () => {
  const zero = readFade(1, 6, guide, services);
  assert.equal(zero.kind, "skin");
  assert.match(zero.ask, /^Ask for a zero fade: a zero at the neck, blended up to a 3/);
  const taper = readFade(GRADES.indexOf("1"), GRADES.indexOf("4"), guide, services);
  assert.equal(taper.kind, "taper");
  assert.equal(taper.title, "1 to 4");
  assert.equal(taper.facts, "35 minutes, £20. Danny cuts the most of these.");
});

test("one grade, or one off the rail, is refused", () => {
  assert.throws(() => readFade(2, 2, guide, services), RangeError);
  assert.throws(() => readFade(0, 8, guide, services), RangeError);
});

test("no barbers named: no claim about who cuts it", () => {
  const r = readFade(0, 5, { ...guide, skin: { service: "skin", barbers: [] } }, services);
  assert.equal(r.facts, "40 minutes, £22.");
});
