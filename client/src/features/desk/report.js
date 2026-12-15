export function deskCSV(items, workload) {
  const rows = workload
    ? [
        ["Faculty", "Classes", "Periods", "Weekly minutes", "Limit (hours)", "Status"],
        ...items.map((r) => [
          r.name,
          r.classes.join(", "),
          r.periods,
          r.minutes,
          r.hours,
          r.status,
        ]),
      ]
    : [
        ["Student", "From", "Through", "Status"],
        ...items.map((r) => [r.name, r.start, r.end, r.status]),
      ];
  return csvFile(rows);
}
export function csvFile(rows) {
  const quote = (v) => {
    const s = String(v ?? "");
    return '"' + (/^\s*[=+@-]/.test(s) ? "'" : "") + s.replaceAll('"', '""') + '"';
  };
  return new Blob([rows.map((row) => row.map(quote).join(",")).join("\r\n")], {
    type: "text/csv;charset=utf-8",
  });
}
