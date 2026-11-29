import { test } from "node:test";
import assert from "node:assert/strict";
import { leadFor, mailHref } from "../../src/core/lib/route.js";
import * as law from "../../src/kits/law/lib/route.js";

test("a subject routes to the person who leads it, or to no one", () => {
  const people = [{ id: "a", name: "Ann", role: "Estimator", email: "ann@x.example" }, { id: "b", name: "Bo", role: "Quality" }];
  const areas = [{ id: "quote", name: "A quote", lead: "a" }, { id: "audit", name: "An audit", lead: "b" }, { id: "gone", name: "Gone", lead: "z" }];
  assert.equal(leadFor("quote", areas, people)?.name, "Ann");
  assert.equal(leadFor("audit", areas, people)?.role, "Quality");
  assert.equal(leadFor("gone", areas, people), null);
  assert.equal(leadFor("nope", areas, people), null);
});

test("mailto links are encoded so any mail app opens them pre-filled", () => {
  assert.equal(mailHref("a@b.example", "Quote: 6082 & PEEK", "Line 1\nLine 2"), "mailto:a@b.example?subject=Quote%3A%206082%20%26%20PEEK&body=Line%201%0ALine%202");
});

test("the law kit still gives the same two functions", () => {
  assert.equal(law.leadFor, leadFor);
  assert.equal(law.mailHref, mailHref);
});
