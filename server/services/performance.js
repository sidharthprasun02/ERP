import { Enrollment } from "../models/Academic.js";
import { Assignment, Submission } from "../models/Operations.js";
import { Attendance, Mark } from "../models/Teaching.js";
import { target, mutate } from "./registrar.js";
import { pageOf, cohort, summaries } from "./teaching.js";
import { grade, policy } from "../config/grading.js";
import { fail } from "../utils/http.js";

export async function performance(actor, query) {
  const course = await target("courses", query.course, actor);
  const where = { course: course._id };
  const [students, marks, attendance, tasks] = await Promise.all([
    Enrollment.find(cohort(course)).populate("student", "name").lean(),
    Mark.find(where).lean(),
    summaries(where, "student"),
    Assignment.find(where).select("maximum").lean(),
  ]);
  const lookup = new Map(marks.map((m) => [String(m.student), m]));
  const maximum = new Map(tasks.map((t) => [String(t._id), t.maximum]));
  const work = await Submission.find({ assignment: { $in: tasks.map((t) => t._id) } })
    .select("student assignment score")
    .lean();
  const scores = new Map();
  for (const w of work) {
    const key = String(w.student),
      s = scores.get(key) || { submitted: 0, reviewed: 0, points: 0, possible: 0 };
    s.submitted++;
    if (w.score != null) {
      s.reviewed++;
      s.points += w.score;
      s.possible += maximum.get(String(w.assignment));
    }
    scores.set(key, s);
  }
  const rows = students.map(({ student, rollNumber }) => {
    const s = scores.get(String(student._id));
    return {
      _id: student._id,
      name: student.name,
      rollNumber,
      ...attendance(student._id),
      ...grade(lookup.get(String(student._id))),
      submitted: s?.submitted || 0,
      reviewed: s?.reviewed || 0,
      coursework: s?.possible ? Math.round((s.points * 100) / s.possible) : null,
    };
  });
  const graded = rows.filter((r) => r.total !== null);
  const stats = {
    bands: policy.bands.map(([, letter]) => ({
      letter,
      count: graded.filter((r) => r.letter === letter).length,
    })),
    pending: rows.length - graded.length,
    students: rows.length,
    low: rows.filter((r) => r.low).length,
    mean: graded.length
      ? Math.round(graded.reduce((a, r) => a + r.total, 0) / graded.length)
      : null,
    failed: graded.filter((r) => r.points === 0).length,
    tasks: tasks.length,
  };
  const match = {
    "Low attendance": (r) => r.low,
    "Missing work": (r) => r.submitted < tasks.length,
    Failing: (r) => r.points === 0,
    "Pending marks": (r) => r.total === null,
  };
  const filtered = rows.filter(
    (r) =>
      (!query.filter || match[query.filter](r)) &&
      (r.name + " " + r.rollNumber).toLowerCase().includes(query.q.toLowerCase()),
  );
  return { ...pageOf(filtered, query), stats, minimum: policy.attendanceMinimum };
}

export async function fillAttendance(actor, { course, date, period, status }) {
  return mutate(async () => {
    const subject = await target("courses", course, actor);
    const roster = await Enrollment.distinct("student", cohort(subject));
    const existing = new Set(
      (await Attendance.distinct("student", { course, date, period })).map(String),
    );
    const missing = roster.filter((s) => !existing.has(String(s)));
    if (!missing.length) fail(409, "There are no unmarked students for this period.");
    await Attendance.insertMany(
      missing.map((student) => ({ student, course, date, period, status, updatedBy: actor._id })),
    );
    return { id: course, saved: missing.length };
  });
}
