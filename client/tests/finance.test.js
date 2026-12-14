import test from "node:test";
import assert from "node:assert/strict";
import { balance, reportCSV } from "../src/features/operations/finance.js";
test("partial payments and aid reduce balances independently", () => {
  assert.equal(balance({ amount: 19999, paid: 99 }), 19900);
  assert.equal(balance({ amount: 19999, paid: 99, aid: 19900 }), 0);
});
test("finance exports paise as exact INR columns", () => {
  assert.equal(
    reportCSV([{ _id: "2026-09", collected: 10001, count: 3 }], "receipts"),
    "Posting month,Count,collected (INR)\r\n2026-09,3,100.01",
  );
  assert.ok(
    reportCSV(
      [
        {
          _id: "2026-09",
          count: 1,
          billed: 10200,
          paid: 8000,
          scholarships: 2000,
          outstanding: 200,
          overdue: 200,
        },
      ],
      "invoices",
    ).endsWith("102.00,20.00,80.00,2.00,2.00"),
  );
});
