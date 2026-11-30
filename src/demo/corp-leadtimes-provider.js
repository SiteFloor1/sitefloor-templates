// @ts-check
/**
 * DEMO ONLY. Simulated lead-time cells for the corporate kit: each cell's sample figure, updated the given number of
 * days before the page is opened (0 = a few minutes ago), so the demo always reads "Updated today" or a recent date.
 * Never bundled into client sites.
 */
export const simulatedLeadTimes = {
  /** @param {any} ctx @returns {Promise<Record<string, { value: string, updated: number }>>} */
  async load(ctx) {
    const now = Date.now();
    /** @type {Record<string, { value: string, updated: number }>} */ const out = {};
    for (const c of ctx.data.corp.leadTimes.cells) {
      if (c.sample) out[c.key] = { value: c.sample.value, updated: c.sample.daysAgo === 0 ? now - 6 * 60e3 : now - c.sample.daysAgo * 864e5 };
    }
    return out;
  },
};
