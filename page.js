const $ = (id) => document.getElementById(id);
const pct = (n, d = 2) => `${(n * 100).toFixed(d)}%`, whole = (n) => n.toLocaleString("en-US");
const value = (id) => ($(id).value.trim() === "" ? NaN : Number($(id).value));

const FIELDS = ["visitorsA", "ordersA", "visitorsB", "ordersB"], numbers = () => Object.fromEntries(FIELDS.map((id) => [id, value(id)]));
function showTest() {
  const r = ABTest.compare(numbers());
  $("bars").hidden = $("share").hidden = !!r.error;
  $("split").hidden = !r.uneven;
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
  $("split").textContent = r.uneven ? `Check your setup first: A had ${whole(value("visitorsA"))} visitors and B had ${whole(value("visitorsB"))}. If you planned half each, a gap like this is almost never luck, and the result may be wrong.` : "";
  const top = Math.max(r.a, r.b) || 1;
  $("barA").style.setProperty("--w", r.a / top); $("barB").style.setProperty("--w", r.b / top);
  $("rateA").textContent = pct(r.a); $("rateB").textContent = pct(r.b);
}
function showPlan() {
  const n = ABTest.visitorsNeeded(value("rate") / 100, value("lift") / 100);
  const days = ABTest.testDays(n, value("daily"));
  $("need").replaceChildren();
  $("days").textContent = !days ? "" : days < 7 ? `That is ${days} ${days === 1 ? "day" : "days"} of traffic. Run it for a full week anyway, because weekdays and weekends differ.` : `That is about ${whole(days)} days.${days > 60 ? " This is long: look for a bigger improvement or test a busier page." : ""}`;
  if (!n) { $("need").textContent = "These two numbers do not work together. Try a smaller improvement."; return; }
  const b = document.createElement("b"); b.textContent = `${whole(n)} visitors per version`;
  $("need").append("You need about ", b, `, ${whole(n * 2)} in total. Decide this before the test and do not stop at the first good day.`);
}
$("test").addEventListener("input", showTest); $("test").addEventListener("submit", (e) => e.preventDefault());
$("rate").addEventListener("input", showPlan); $("lift").addEventListener("input", showPlan); $("daily").addEventListener("input", showPlan);
function openShared() {
  const shared = ABTest.fromHash(location.hash);
  if (shared) for (const id of FIELDS) $(id).value = shared[id];
  showTest();
}
$("share").addEventListener("click", async () => {
  const link = location.href.split("#")[0] + ABTest.toHash(numbers()), label = "Copy a link to this result";
  history.replaceState(null, "", link);
  try { await navigator.clipboard.writeText(link); $("share").textContent = "Link copied"; } catch { $("share").textContent = "Copy the link from the address bar"; }
  setTimeout(() => { $("share").textContent = label; }, 2200);
});
addEventListener("hashchange", openShared);
openShared(); showPlan();
