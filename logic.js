/* The statistics behind the page. No page code here, so the tests can run it alone. */
(function (root) {
  /* Share of a normal curve below z (Abramowitz and Stegun 7.1.26, error under 0.0000002). */
  function normal(z) {
    const x = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * x);
    const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return z < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
  }

  function problem({ visitorsA, ordersA, visitorsB, ordersB }) {
    const all = [visitorsA, ordersA, visitorsB, ordersB];
    if (all.some((n) => !Number.isInteger(n) || n < 0)) return "Please enter whole numbers.";
    if (!visitorsA || !visitorsB) return "Each version needs at least one visitor.";
    if (ordersA > visitorsA || ordersB > visitorsB) return "A version cannot have more conversions than visitors.";
    return "";
  }

  /* True when a half and half split would almost never give these visitor numbers (below 0.1%). */
  const uneven = (nA, nB) => 2 * (1 - normal(Math.abs(nA - nB) / Math.sqrt(nA + nB))) < 0.001;

  /* Two-sided test on two conversion rates, with a 95% range for the difference. */
  function compare(input) {
    const error = problem(input);
    if (error) return { error };
    const { visitorsA: nA, ordersA: cA, visitorsB: nB, ordersB: cB } = input;
    const a = cA / nA, b = cB / nB, both = (cA + cB) / (nA + nB);
    const spread = Math.sqrt(both * (1 - both) * (1 / nA + 1 / nB));
    const z = spread ? (b - a) / spread : 0, chance = 2 * (1 - normal(Math.abs(z)));
    const margin = 1.96 * Math.sqrt((a * (1 - a)) / nA + (b * (1 - b)) / nB);
    const few = Math.min(cA, cB, nA - cA, nB - cB) < 10;
    const sure = !few && chance < 0.05;
    return { a, b, lift: a ? (b - a) / a : null, chance, low: b - a - margin, high: b - a + margin, few, uneven: uneven(nA, nB), verdict: few ? "early" : sure ? (b > a ? "B" : "A") : "open" };
  }

  /* Visitors needed per version to notice a given change: 95% confidence, 80% power. */
  function visitorsNeeded(rate, lift) {
    const target = rate * (1 + lift);
    if (!(rate > 0 && rate < 1) || !(target > 0 && target < 1) || !lift) return null;
    return Math.ceil(((1.959964 + 0.841621) ** 2 * (rate * (1 - rate) + target * (1 - target))) / (target - rate) ** 2);
  }

  /* Days needed when the visitors of a page are split between two versions. */
  const testDays = (perVersion, daily) => (perVersion > 0 && daily > 0 ? Math.ceil((perVersion * 2) / daily) : null);

  /* A test as the end of a web address, and back: #a=2400,96&b=2380,131 */
  const toHash = ({ visitorsA, ordersA, visitorsB, ordersB }) => `#a=${visitorsA},${ordersA}&b=${visitorsB},${ordersB}`;
  function fromHash(hash) {
    const found = /^#a=(\d{1,12}),(\d{1,12})&b=(\d{1,12}),(\d{1,12})$/.exec(hash);
    if (!found) return null;
    const [visitorsA, ordersA, visitorsB, ordersB] = found.slice(1).map(Number);
    return { visitorsA, ordersA, visitorsB, ordersB };
  }

  const api = { normal, compare, visitorsNeeded, testDays, toHash, fromHash };
  if (typeof module !== "undefined") module.exports = api; else root.ABTest = api;
})(globalThis);
