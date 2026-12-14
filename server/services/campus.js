import { Facility, Allocation } from "../models/Campus.js";
import { User } from "../models/User.js";
import { fail } from "../utils/http.js";
import { today } from "./operations.js";

const conflict = (message) => fail(409, message);
const open = { $in: ["Pending", "Active"] };
async function load(Model, id, version, where = {}) {
  const doc = await Model.findOne({ _id: id, ...where });
  if (!doc) fail(404, "Record unavailable.");
  if (doc.__v !== version) conflict("This record changed. Refresh and try again.");
  return doc;
}
export async function catalog(user, q) {
  const { kind, view, filter, page, size, sort, order } = q;
  const student = user.role === "student";
  const where = { kind };
  const pattern = new RegExp(q.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
  const search = [{ name: pattern }, { code: pattern }, { details: pattern }];
  const inventory = view === "catalog";
  const Model = inventory ? Facility : Allocation;
  if (inventory) {
    if (student || filter !== "Archived") where.archived = false;
    else where.archived = true;
    if (filter === "Available") where.$expr = { $lt: ["$used", "$capacity"] };
    if (filter === "Full") where.$expr = { $eq: ["$used", "$capacity"] };
    if (q.q) where.$or = search;
  } else {
    if (student) where.student = user._id;
    if (filter === "Overdue") {
      where.status = "Active";
      where.due = { $lt: today() };
    } else if (filter) where.status = filter;
    if (q.q) {
      where.$or = [
        { "snapshot.code": pattern },
        { "snapshot.name": pattern },
        { "snapshot.details": pattern },
      ];
      if (!student)
        where.$or.push({
          student: {
            $in: await User.distinct("_id", {
              role: "student",
              $or: [{ name: pattern }, { email: pattern }],
            }),
          },
        });
    }
  }
  const cursor = Model.find(where)
    .sort({ [sort]: order === "desc" ? -1 : 1, _id: 1 })
    .skip((page - 1) * size)
    .limit(size);
  if (!inventory) {
    if (!student) cursor.populate("student", "name email");
  }
  const [items, total] = await Promise.all([cursor.lean(), Model.countDocuments(where)]);
  if (!inventory)
    for (const row of items) {
      row.facility = row.snapshot;
      delete row.snapshot;
    }
  if (inventory && student) {
    const mine = await Allocation.find({ student: user._id, kind, status: open })
      .select("facility status")
      .lean();
    for (const item of items)
      item.mine = mine.find((r) => String(r.facility) === String(item._id))?.status;
  }
  return { items, total, page, size, today: today() };
}

export async function manage(actor, action, id, input) {
  const { version, ...fields } = input;
  if (action === "create") return Facility.create(fields);
  if (["edit", "archive"].includes(action)) {
    const item = await load(Facility, id, version);
    if (item.used || (await Allocation.exists({ facility: id, status: "Pending" })))
      conflict("Finish open requests and allocations first.");
    if (action === "archive") item.archived = !item.archived;
    else item.set(fields);
    return item.save();
  }
  let item, entry;
  if (["request", "assign"].includes(action)) {
    item = await load(Facility, id, version);
    if (item.archived || item.used >= item.capacity) conflict("No units available.");
    const student =
      action === "request"
        ? actor
        : await User.findOne({ email: input.email, role: "student", active: true });
    if (!student) fail(400, "Choose an active student account.");
    const existing = { kind: item.kind, student: student._id, status: open };
    if (item.kind === "Library") existing.facility = id;
    if (await Allocation.exists(existing))
      conflict("An open request or allocation already exists for this student.");
    entry = new Allocation({
      facility: id,
      kind: item.kind,
      student: student._id,
      snapshot: { name: item.name, code: item.code, details: item.details },
    });
    if (action === "request") return entry.save();
  } else {
    entry = await load(Allocation, id, version, action === "cancel" ? { student: actor._id } : {});
    item = await Facility.findById(entry.facility);
    if (!item) fail(404, "Resource unavailable.");
    const active = ["close", "renew"].includes(action);
    if (entry.status !== (active ? "Active" : "Pending"))
      conflict("This action is no longer available.");
    if (["cancel", "decline"].includes(action)) {
      entry.status = action === "decline" ? "Declined" : "Cancelled";
      entry.decision = input.decision;
      entry.closed = today();
      return entry.save();
    }
    if (action === "close") {
      entry.status = "Closed";
      entry.closed = today();
      item.used--;
      await item.save();
      return entry.save();
    }
    if (action === "renew") {
      if (input.due <= entry.due || input.due < today()) fail(400, "Choose a later date.");
      entry.due = input.due;
      return entry.save();
    }
    if (!(await User.exists({ _id: entry.student, role: "student", active: true })))
      conflict("Student account inactive.");
  }
  if (input.due < today()) fail(400, "Choose today or a later date.");
  if (item.archived || item.used >= item.capacity) conflict("No units available.");
  const taken = new Set(
    await Allocation.distinct("unit", { facility: item._id, status: "Active" }),
  );
  let unit = 1;
  while (taken.has(unit)) unit++;
  if (unit > item.capacity) conflict("All units are assigned.");
  entry.set({ unit, due: input.due, issued: today(), status: "Active" });
  item.used++;
  await item.save();
  return entry.save();
}
