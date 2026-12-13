import mongoose from "mongoose";
import { policy } from "../config/grading.js";
const { Schema } = mongoose;
const ref = (model) => ({ type: Schema.Types.ObjectId, ref: model, required: true });
const record = { course: ref("Course"), student: ref("User"), updatedBy: ref("User") };
const score = (max) => ({
  type: Number,
  min: 0,
  max,
  default: null,
  validate: (v) => v === null || Number.isInteger(v),
});
function model(name, fields, index) {
  const schema = new Schema(fields, {
    timestamps: true,
    strict: "throw",
    optimisticConcurrency: true,
  });
  schema.index(index, { unique: true });
  if (fields.student) schema.index({ student: 1, course: 1 });
  return mongoose.model(name, schema, "erp_" + name.toLowerCase());
}
export const Attendance = model(
  "Attendance",
  {
    ...record,
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    period: { type: Number, min: 1, max: 16, required: true },
    status: { type: String, required: true, enum: ["Present", "Absent", "Excused"] },
  },
  { course: 1, date: 1, period: 1, student: 1 },
);
export const Mark = model(
  "Mark",
  { ...record, internal: score(policy.internal), external: score(policy.external) },
  { course: 1, student: 1 },
);
export const Slot = model(
  "Slot",
  {
    course: ref("Course"),
    day: { type: Number, min: 1, max: 7, required: true },
    start: { type: String, required: true },
    end: { type: String, required: true },
    room: { type: String, trim: true, uppercase: true, required: true, maxlength: 48 },
    updatedBy: ref("User"),
  },
  { day: 1, start: 1, course: 1 },
);
export const initTeaching = () => Promise.all([Attendance.init(), Mark.init(), Slot.init()]);
