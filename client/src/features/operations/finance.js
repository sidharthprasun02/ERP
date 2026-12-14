export const balance = (row) => row.amount - row.paid - (row.aid || 0);
export const fields = {
  invoices: ["billed", "scholarships", "paid", "outstanding", "overdue"],
  receipts: ["collected"],
};
export function reportCSV(rows, mode) {
  const keys = fields[mode];
  const header = [
    mode === "invoices" ? "Due month" : "Posting month",
    "Count",
    ...keys.map((k) => k + " (INR)"),
  ].join(",");
  return [
    header,
    ...rows.map((row) =>
      [row._id, row.count, ...keys.map((k) => (row[k] / 100).toFixed(2))].join(","),
    ),
  ].join("\r\n");
}
