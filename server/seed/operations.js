import { Course } from "../models/Academic.js";
import { User } from "../models/User.js";
import { Assignment, Invoice, Notice, Submission, Family } from "../models/Operations.js";
// Only called from the disposable replica set demo.
import { Facility } from "../models/Campus.js";
export async function seedOperations() {
  await Facility.insertMany([
    {
      kind: "Library",
      code: "CS-01",
      name: "Programming fundamentals",
      details: "A. Rao · Shelf C2 · Second edition",
      capacity: 4,
    },
    {
      kind: "Hostel",
      code: "N-204",
      name: "North Hall · Room 204",
      details: "Second floor · Twin sharing",
      capacity: 2,
    },
    {
      kind: "Transport",
      code: "BUS-04",
      name: "Central Station to Campus",
      details: "Central Station 07:30 · City Park 07:45 · Campus 08:10 IST",
      capacity: 32,
    },
  ]);
  const course = await Course.findOne({ code: "CS101" });
  const student = await User.findOne({ email: "student@campus.test" });
  const accountant = await User.findOne({ email: "accountant@campus.test" });
  const parent = await User.findOne({ email: "parent@campus.test" });
  await Family.create({
    parent: parent._id,
    student: student._id,
    createdBy: (await User.findOne({ role: "super_admin" }))._id,
  });
  const due = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
  const fields = { course: course.id, author: course.faculty };
  const task = await Assignment.create({
    ...fields,
    title: "Iteration",
    maximum: 10,
    due,
    body: "Describe a use case for a loop.",
  });
  await Submission.create({
    assignment: task.id,
    student: student.id,
    body: "A loop can sum a list of marks to calculate the class average.",
  });
  await Assignment.create({
    ...fields,
    title: "Testing functions",
    maximum: 20,
    due,
    body: "Write two boundary tests for a percentage calculator.",
  });
  await Notice.create({
    ...fields,
    title: "Lab preparation",
    body: "Bring your test cases to the next programming lab.",
  });
  await Invoice.create({
    title: "Semester 1",
    student: student.id,
    due,
    amount: 1250000,
    lines: [
      { label: "Tuition", amount: 1000000 },
      { label: "Laboratory", amount: 250000 },
    ],
    paid: 500000,
    payments: [{ reference: "DEMO-001", amount: 500000, receivedBy: accountant.id }],
  });
}
