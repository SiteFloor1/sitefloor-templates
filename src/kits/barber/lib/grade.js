// @ts-check
/**
 * The fade read off the clipper grades: pick where a fade starts (at the neck) and where it ends, and get what to ask
 * for, the shop's own price and time for that cut, and the barbers the shop says cut it most. Pure and unit-tested;
 * the barber-grade feature draws it (src/kits/barber/features/barber-grade).
 */

/** The guard grades from the neck up, as a barber says them. */
export const GRADES = ["skin", "0", "½", "1", "1½", "2", "3", "4"];
const SAY = { skin: "skin", "0": "a zero", "½": "a half", "1": "a 1", "1½": "a one and a half", "2": "a 2", "3": "a 3", "4": "a 4" };
/** Where the fade starts: at or below this index it's a skin (or zero) fade, above it a taper. */
const SKIN_UP_TO = 1;

/**
 * @typedef {{ service: string, barbers: string[] }} GuideCut
 * @typedef {{ skin: GuideCut, taper: GuideCut }} FadeGuide
 * @typedef {{ id: string, name: string, price: number, minutes: number }} Service
 * @typedef {{ title: string, ask: string, kind: "skin"|"taper", service: Service|undefined, barbers: string[], facts: string, message: string }} Reading
 */

/** @param {string[]} names */
const listWords = (names) => names.length <= 1 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;

/**
 * @param {number} a one end, an index into GRADES
 * @param {number} b the other end
 * @param {FadeGuide} guide the shop's settings (site.json → fadeGuide)
 * @param {Service[]} services the shop's services
 * @returns {Reading}
 */
export function readFade(a, b, guide, services) {
  if (![a, b].every((i) => Number.isInteger(i) && i >= 0 && i < GRADES.length) || a === b) throw new RangeError("two different grades");
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const kind = lo <= SKIN_UP_TO ? "skin" : "taper";
  const cut = guide[kind];
  const service = services.find((s) => s.id === cut.service);
  const top = SAY[/** @type {keyof typeof SAY} */ (GRADES[hi])];
  const title = lo === 0 ? `Skin to ${top}` : `${GRADES[lo]} to ${GRADES[hi]}`;
  const name = kind === "skin" ? (lo === 0 ? "skin fade" : "zero fade") : "taper fade";
  const ask = `Ask for a ${name}: ${SAY[/** @type {keyof typeof SAY} */ (GRADES[lo])]} at the neck, blended up to ${top}, longer on top.`;
  const who = cut.barbers.length ? ` ${listWords(cut.barbers)} ${cut.barbers.length === 1 ? "cuts" : "cut"} the most of these.` : "";
  const facts = service ? `${service.minutes} minutes, £${service.price}.${who}` : who.trim();
  const message = `Hi, I'd like to book a ${name}, ${title.toLowerCase()}${service ? ` (${service.name})` : ""}.`;
  return { title, ask, kind, service, barbers: cut.barbers, facts, message };
}

/** The reading a page opens on: skin to a 2, the fade most people ask for. */
export const START = /** @type {const} */ ([0, 5]);
