import { can } from "../config/permissions.js";
import { policy } from "../config/grading.js";
import { Assignment, Invoice, Notice, Submission } from "../models/Operations.js";
import { Attendance, Mark } from "../models/Teaching.js";
import { courseIds, feeScope, noticesFor, today } from "./operations.js";
export async function overview(user) {
  const metrics = {},
    charts = [];
  const allowed = (resource) => can(user.role, resource, "read");
  const student = user.role === "student";
  if (allowed("assignments")) {
    const ids = await courseIds(user);
    const records = student ? { student: user._id } : { course: { $in: ids } };
    metrics["Courses"] = ids.length;
    if (student) {
      const assignments = await Assignment.distinct("_id", {
        course: { $in: ids },
        due: { $gte: today() },
      });
      metrics["Due work"] =
        assignments.length -
        (await Submission.countDocuments({ student: user._id, assignment: { $in: assignments } }));
    } else {
      const tasks = await Assignment.distinct("_id", { course: { $in: ids } });
      metrics["Awaiting review"] = await Submission.countDocuments({
        assignment: { $in: tasks },
        score: { $exists: false },
      });
    }
    const trend = await Attendance.aggregate([
      { $match: { ...records, status: { $in: ["Present", "Absent"] } } },
      {
        $group: {
          _id: "$date",
          value: { $avg: { $cond: [{ $eq: ["$status", "Present"] }, 100, 0] } },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 10 },
    ]);
    charts.push({
      title: "Attendance · last ten class dates",
      unit: "%",
      points: trend.reverse().map((r) => ({ name: r._id.slice(5), value: Math.round(r.value) })),
    });
    const [results] = await Mark.aggregate([
      { $match: { ...records, internal: { $type: "number" }, external: { $type: "number" } } },
      {
        $group: {
          _id: null,
          pass: {
            $avg: {
              $cond: [
                { $gte: [{ $add: ["$internal", "$external"] }, policy.bands.at(-2)[0]] },
                100,
                0,
              ],
            },
          },
        },
      },
    ]);
    metrics["Pass rate"] = results ? Math.round(results.pass) + "%" : "—";
  }
  if (allowed("fees")) {
    const match = feeScope(user);
    const [sum] = await Invoice.aggregate([
      { $match: match },
      { $group: { _id: null, total: { $sum: "$amount" }, paid: { $sum: "$paid" } } },
    ]);
    const months = await Invoice.aggregate([
      { $match: match },
      { $unwind: "$payments" },
      {
        $group: {
          _id: {
            $dateToString: { date: "$payments.date", format: "%Y-%m", timezone: "Asia/Kolkata" },
          },
          value: { $sum: "$payments.amount" },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 6 },
    ]);
    const format = (n) => "₹" + (n / 100).toLocaleString("en-IN");
    metrics["Outstanding"] = format(sum ? sum.total - sum.paid : 0);
    metrics[student ? "Paid" : "Collected"] = format(sum?.paid || 0);
    charts.push({
      title: student ? "Payments by month" : "Fee collection by month",
      unit: "₹",
      points: months.reverse().map((r) => ({ name: r._id, value: r.value / 100 })),
    });
  }
  metrics.Notices = await Notice.countDocuments(await noticesFor(user));
  return { metrics, charts };
}
