import { Course } from "../models/Academic.js";
import { User } from "../models/User.js";
import { Assignment, Invoice, Notice, Submission } from "../models/Operations.js";
// Only called from the disposable replica set demo.
export async function seedOperations() {
  const course = await Course.findOne({ code: "CS101" });
  const student = await User.findOne({ email: "student@campus.test" });
  const accountant = await User.findOne({ email: "accountant@campus.test" });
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
