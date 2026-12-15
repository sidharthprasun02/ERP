import test from "node:test";
import assert from "node:assert/strict";
import { deskCSV } from "../src/features/desk/report.js";
test("desk exports omit private notes, retain zero minutes and quote formulas", async () => {
  const student = { name: "=formula", reason: "private", note: "private", status: "Approved" };
  const leave = await deskCSV([student], false).text();
  assert.ok(leave.includes("'=formula"));
  assert.ok(!leave.includes("private"));
  const load = await deskCSV(
    [{ name: "Teacher", classes: ["A", "B"], minutes: 0, periods: 0 }],
    true,
  ).text();
  assert.ok(load.includes('"A, B","0","0"'));
});
