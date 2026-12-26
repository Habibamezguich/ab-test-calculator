const test = require("node:test"), assert = require("node:assert/strict");
const { normal, compare, visitorsNeeded, testDays, toHash, fromHash } = require("../logic.js");
const near = (value, wanted, gap) => assert.ok(Math.abs(value - wanted) < gap, `${value} should be near ${wanted}`);
const run = (visitorsA, ordersA, visitorsB, ordersB) => compare({ visitorsA, ordersA, visitorsB, ordersB });

test("the normal curve matches published values", () => {
  near(normal(0), 0.5, 1e-6);
  near(normal(1.96), 0.9750021, 1e-6);
  near(normal(-1.6448536), 0.05, 1e-6);
});
test("a clear win for B, checked by hand: z = 2.103, p = 0.0355", () => {
  const r = run(1000, 100, 1000, 130);
  near(r.chance, 0.0355, 0.0002);
  near(r.lift, 0.3, 1e-9);
  assert.equal(r.verdict, "B");
  assert.ok(r.low > 0);
});
test("swapping the versions swaps the winner", () => assert.equal(run(1000, 130, 1000, 100).verdict, "A"));
test("a small difference stays open", () => assert.equal(run(1000, 100, 1000, 108).verdict, "open"));
test("very few conversions never name a winner", () => assert.equal(run(100, 0, 100, 9).verdict, "early"));
test("identical versions have no difference", () => near(run(500, 50, 500, 50).chance, 1, 1e-6));
test("impossible numbers are refused", () => {
  assert.match(run(10, 11, 10, 1).error, /more conversions/);
  assert.match(run(0, 0, 10, 1).error, /at least one/);
  assert.match(run(NaN, 1, 10, 1).error, /whole numbers/);
});
test("going from 5% to 6% needs about 8,160 visitors per version", () => near(visitorsNeeded(0.05, 0.2), 8158, 6));
test("no useful answer for an impossible target", () => assert.equal(visitorsNeeded(0.6, 1), null));
test("a shared link opens on the same numbers", () => {
  const input = { visitorsA: 2400, ordersA: 96, visitorsB: 2380, ordersB: 131 };
  assert.equal(toHash(input), "#a=2400,96&b=2380,131");
  assert.deepEqual(fromHash(toHash(input)), input);
});
test("a damaged link is ignored", () => {
  for (const bad of ["", "#a=1,2", "#a=x,1&b=2,3", "#a=1,2&b=3,4<script>"]) assert.equal(fromHash(bad), null);
});
test("the length of a test counts both versions and rounds up", () => {
  assert.equal(testDays(1000, 500), 4);
  assert.equal(testDays(1001, 500), 5);
  assert.equal(testDays(1000, 0), null);
  assert.equal(testDays(null, 500), null);
});
test("a broken half and half split is noticed, a normal one is not", () => {
  const run = (visitorsA, visitorsB) => compare({ visitorsA, ordersA: 100, visitorsB, ordersB: 100 }).uneven;
  assert.equal(run(2400, 2380), false);
  assert.equal(run(5000, 5200), false);
  assert.equal(run(3000, 2400), true);
});
