import { Invoice } from "../models/Operations.js";
import { Scheme } from "../models/Registry.js";
import { fail } from "../utils/http.js";
import { today } from "./operations.js";

function checkBalance(invoice, amount) {
  if (amount > invoice.amount - invoice.paid - (invoice.aid || 0))
    fail(409, "Amount exceeds the outstanding balance. Refresh the invoice.");
}
export function recordPayment(invoice, { amount, reference }, actor) {
  checkBalance(invoice, amount);
  if (invoice.payments.some((p) => p.reference === reference))
    fail(409, "Payment already recorded.");
  invoice.payments.push({ amount, reference, receivedBy: actor._id });
  invoice.paid += amount;
}
export async function requestCredit(user, { kind, amount, detail, scheme }, key) {
  const invoice = await Invoice.findOne({ _id: key, student: user._id });
  if (!invoice) fail(404, "Invoice unavailable.");
  checkBalance(invoice, amount);
  if (scheme && kind !== "Scholarship") fail(400, "Select a scholarship request.");
  if (kind === "Scholarship") {
    const program = await Scheme.findOne(scheme ? { _id: scheme } : { subject: detail }).collation({
      locale: "en",
      strength: 2,
    });
    if (scheme && !program) fail(404, "Scholarship unavailable.");
    if (program) {
      if (program.closed || program.deadline < today()) fail(409, "Applications are closed.");
      detail = program.subject;
      const awarded = invoice.requests
        .filter((r) => r.kind === kind && r.status === "Approved" && r.detail === detail)
        .reduce((sum, r) => sum + r.amount, 0);
      if (awarded + amount > program.amount)
        fail(400, "Request exceeds the scholarship limit for this invoice.");
    }
  }
  if (invoice.requests.some((r) => r.kind === kind && r.status === "Pending"))
    fail(409, "An application of this type is already pending.");
  if (invoice.requests.length >= 50)
    fail(409, "Contact the accounts office for further adjustments.");
  if (kind === "Transfer") {
    if (!/^[a-zA-Z0-9_-]{3,64}$/.test(detail))
      fail(400, "Use 3–64 letters, numbers, underscores or hyphens for the bank reference.");
    detail = detail.toUpperCase();
    if (invoice.payments.some((p) => p.reference === detail))
      fail(409, "Payment already recorded.");
  }
  invoice.requests.push({ kind, amount, detail });
  return invoice.save();
}
export async function reviewCredit(user, { request, approve, decision }, key) {
  const invoice = await Invoice.findById(key);
  const item = invoice?.requests.id(request);
  if (!item) fail(404, "Application unavailable.");
  if (item.status !== "Pending") fail(409, "This application has already been reviewed.");
  if (approve) {
    checkBalance(invoice, item.amount);
    if (item.kind === "Transfer")
      recordPayment(invoice, { amount: item.amount, reference: item.detail }, user);
    else invoice.aid = (invoice.aid || 0) + item.amount;
  }
  Object.assign(item, {
    status: approve ? "Approved" : "Rejected",
    decision,
    reviewed: new Date(),
    reviewer: user._id,
  });
  return invoice.save();
}

// Invoice totals are grouped by due month. Cash receipts use their actual posting month.
export async function financialReport() {
  const balance = { $subtract: ["$amount", { $add: ["$paid", { $ifNull: ["$aid", 0] }] }] };
  const [invoices, receipts] = await Promise.all([
    Invoice.aggregate([
      {
        $group: {
          _id: { $substrBytes: ["$due", 0, 7] },
          count: { $sum: 1 },
          billed: { $sum: "$amount" },
          scholarships: { $sum: "$aid" },
          paid: { $sum: "$paid" },
          outstanding: { $sum: balance },
          overdue: { $sum: { $cond: [{ $lt: ["$due", today()] }, balance, 0] } },
        },
      },
      { $sort: { _id: -1 } },
    ]),
    Invoice.aggregate([
      { $unwind: "$payments" },
      {
        $group: {
          _id: {
            $dateToString: { date: "$payments.date", format: "%Y-%m", timezone: "Asia/Kolkata" },
          },
          count: { $sum: 1 },
          collected: { $sum: "$payments.amount" },
        },
      },
      { $sort: { _id: -1 } },
    ]),
  ]);
  return { invoices, receipts, asOf: today() };
}
