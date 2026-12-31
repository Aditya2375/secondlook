var assert = require("assert");
var S = require("../parse.js");

function check(name, fn) {
  try {
    fn();
    console.log("ok   " + name);
  } catch (e) {
    console.log("FAIL " + name);
    console.log("     " + e.message);
    process.exitCode = 1;
  }
}

var sample = [
  "NORTHFIELD HEALTH PLAN",
  "Member ID: M88421",
  "Claim Number: CL-9931",
  "Date of service: 12/04/2026",
  "Denial date: December 18, 2026",
  "Billed amount: $1,240.00",
  "CO-197: Precertification/authorization/notification absent.",
  "CO-50: Non-covered, not deemed a medical necessity.",
  "You may appeal within 180 days of the date of this notice."
].join("\n");

var parsed = S.parseLetter(sample);

check("finds both codes", function () {
  var keys = parsed.codes.map(function (c) { return c.key; });
  assert.deepStrictEqual(keys, ["CO-197", "CO-50"]);
});

check("reads claim number", function () {
  assert.strictEqual(parsed.claim, "CL-9931");
});

check("reads member id", function () {
  assert.strictEqual(parsed.member, "M88421");
});

check("reads plan name", function () {
  assert.strictEqual(parsed.plan, "NORTHFIELD HEALTH PLAN");
});

check("reads the appeal window", function () {
  assert.strictEqual(parsed.window.days, 180);
});

check("finds both date formats", function () {
  var isos = parsed.dates.map(function (d) { return d.iso; });
  assert.deepStrictEqual(isos, ["2026-12-04", "2026-12-18"]);
});

check("counts the deadline from the latest date", function () {
  var d = S.deadline(parsed, "2026-12-31");
  assert.strictEqual(d.known, true);
  assert.strictEqual(d.due, "2027-06-16");
  assert.strictEqual(d.left, 167);
});

check("says so when there is no window", function () {
  var p = S.parseLetter("Claim Number: AB-12\nCO-29 filing limit expired.");
  var d = S.deadline(p, "2026-12-31");
  assert.strictEqual(d.known, false);
  assert.ok(d.text.indexOf("does not state a deadline") !== -1);
});

check("explains a known code", function () {
  var info = S.explain(parsed);
  assert.strictEqual(info[0].known, true);
  assert.strictEqual(info[0].label, "Prior authorization was not on file");
});

check("keeps an unknown code visible", function () {
  var p = S.parseLetter("CO-999 something odd");
  var info = S.explain(p);
  assert.strictEqual(info[0].known, false);
  assert.ok(info[0].plain.indexOf("not in the list") !== -1);
});

check("bare code numbers are found", function () {
  var p = S.parseLetter("Reason code 50 applies.");
  assert.strictEqual(p.codes[0].key, "CO-50");
});

check("checklist follows the codes", function () {
  var list = S.checklist(parsed).join(" ");
  assert.ok(list.indexOf("prior authorization") !== -1);
  assert.ok(list.indexOf("medically necessary") !== -1);
});

check("letter carries the claim details", function () {
  var text = S.letter(parsed, { name: "A Person", address: "1 Road", today: "2026-12-31" });
  assert.ok(text.indexOf("A Person") !== -1);
  assert.ok(text.indexOf("CL-9931") !== -1);
  assert.ok(text.indexOf("CO-197") !== -1);
  assert.ok(text.indexOf("180") === -1);
});

check("letter works with nothing filled in", function () {
  var text = S.letter(S.parseLetter("nothing useful here"));
  assert.ok(text.indexOf("[your name]") !== -1);
  assert.ok(text.indexOf("[claim number]") !== -1);
});
