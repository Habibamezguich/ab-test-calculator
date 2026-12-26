const $ = (id) => document.getElementById(id);
const pct = (n, d = 2) => `${(n * 100).toFixed(d)}%`, whole = (n) => n.toLocaleString("en-US");
const value = (id) => ($(id).value.trim() === "" ? NaN : Number($(id).value));

function showTest() {
  const r = ABTest.compare(Object.fromEntries(["visitorsA", "ordersA", "visitorsB", "ordersB"].map((id) => [id, value(id)])));
  $("bars").hidden = !!r.error;
  $("answer").dataset.verdict = r.error ? "none" : r.verdict;
  if (r.error) { $("verdict").textContent = "Check the numbers"; $("why").textContent = r.error; return; }
  const points = (n) => `${n >= 0 ? "+" : "−"}${Math.abs(n * 100).toFixed(2)}`;
  const luck = r.chance < 0.001 ? "less than 0.1%" : pct(r.chance, 1), range = `The real difference is probably between ${points(r.low)} and ${points(r.high)} points.`;
  $("verdict").textContent = { B: "Yes, version B won.", A: "No, version A is better.", open: "Not proven yet.", early: "Too early to say." }[r.verdict];
  $("why").textContent = r.verdict === "early"
    ? "At least one result is too small: wait until each version has 10 conversions or more."
    : r.verdict === "open"
      ? `If both versions were equal, you would still see a gap this big ${luck} of the time. ${range} Keep the test running, or accept that they perform alike.`
      : `If both versions were equal, you would see a gap this big only ${luck} of the time. ${range}`;
  const top = Math.max(r.a, r.b) || 1;
  $("barA").style.setProperty("--w", r.a / top); $("barB").style.setProperty("--w", r.b / top);
  $("rateA").textContent = pct(r.a); $("rateB").textContent = pct(r.b);
}
function showPlan() {
  const n = ABTest.visitorsNeeded(value("rate") / 100, value("lift") / 100);
  $("need").replaceChildren();
  if (!n) { $("need").textContent = "These two numbers do not work together. Try a smaller improvement."; return; }
  const b = document.createElement("b"); b.textContent = `${whole(n)} visitors per version`;
  $("need").append("You need about ", b, `, ${whole(n * 2)} in total. Decide this before the test and do not stop at the first good day.`);
}
$("test").addEventListener("input", showTest); $("test").addEventListener("submit", (e) => e.preventDefault());
$("rate").addEventListener("input", showPlan); $("lift").addEventListener("input", showPlan);
showTest(); showPlan();
