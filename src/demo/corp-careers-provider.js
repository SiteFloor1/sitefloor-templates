// @ts-check
/**
 * DEMO ONLY. Sample vacancies for the corporate kit: each closes the given number of days after the page is opened,
 * so the demo never shows a closed job. Never bundled into client sites (a client reads its own sheet).
 */
export const sampleCareers = {
  /** @param {any} ctx @param {string} today */
  async load(ctx, today) {
    return (ctx.data.corp.careers.items ?? []).map((/** @type {any} */ j) => {
      const d = new Date(`${today}T12:00:00Z`);
      d.setUTCDate(d.getUTCDate() + j.closesInDays);
      return { id: j.id, title: j.title, type: j.type, place: j.place, line: j.line, salary: j.salary, closes: d.toISOString().slice(0, 10) };
    });
  },
};
