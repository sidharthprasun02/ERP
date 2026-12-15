import { Facility, Allocation } from "../models/Campus.js";
import { User } from "../models/User.js";
import { fail } from "../utils/http.js";
import { today } from "./operations.js";

const conflict = (message) => fail(409, message);
const open = { $in: ["Pending", "Active"] };
const queueOrder = { createdAt: 1, _id: 1 };
export function assessment(row, day = today()) {
  const lateDays =
    row.due && ["Active", "Closed"].includes(row.status)
      ? Math.max(0, (Date.parse(row.closed || day) - Date.parse(row.due)) / 86400000)
      : 0;
  return { lateDays, fine: lateDays * (row.dailyFine || 0) };
}
export async function readyBooks(student) {
  const rows = await Allocation.find({ student, kind: "Library", status: "Pending" })
    .select("facility snapshot.name status createdAt")
    .lean();
  if (rows.length) await libraryRows(rows, false);
  return rows.filter((r) => r.ready);
}
async function libraryRows(items, inventory) {
  const ids = items.map((r) => (inventory ? r._id : r.facility));
  const queue = await Allocation.find({ facility: { $in: ids }, status: "Pending" })
    .sort(queueOrder)
    .select("facility")
    .lean();
  const positions = new Map(),
    counts = new Map();
  for (const q of queue) {
    const key = String(q.facility),
      position = (counts.get(key) || 0) + 1;
    counts.set(key, position);
    positions.set(String(q._id), position);
  }
  const titles = inventory
    ? items
    : await Facility.find({ _id: { $in: ids } })
        .select("used capacity")
        .lean();
  const stock = new Map(titles.map((t) => [String(t._id), t.capacity - t.used]));
  for (const r of items) {
    const key = String(inventory ? r._id : r.facility);
    r.waiting = counts.get(key) || 0;
    r.free = stock.get(key) || 0;
    if (!inventory) {
      Object.assign(r, assessment(r));
      if (r.status === "Pending") {
        r.position = positions.get(String(r._id));
        r.ready = r.position <= r.free;
      }
    }
  }
}
export async function libraryReport() {
  const [stock] = await Facility.aggregate([
    { $match: { kind: "Library", archived: false } },
    {
      $group: {
        _id: null,
        titles: { $sum: 1 },
        copies: { $sum: "$capacity" },
        issued: { $sum: "$used" },
      },
    },
  ]);
  const day = today();
  const summary = {
    titles: stock?.titles || 0,
    copies: stock?.copies || 0,
    issued: stock?.issued || 0,
    waiting: 0,
    returned: 0,
    overdue: 0,
    estimated: 0,
  };
  const groups = await Allocation.aggregate([
    { $match: { kind: "Library", status: { $in: ["Pending", "Closed", "Active"] } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  for (const g of groups) {
    if (g._id === "Pending") summary.waiting = g.count;
    if (g._id === "Closed") summary.returned = g.count;
  }
  for await (const loan of Allocation.find({ kind: "Library", status: "Active", due: { $lt: day } })
    .select("status due dailyFine")
    .lean()
    .cursor()) {
    summary.overdue++;
    summary.estimated += assessment(loan, day).fine;
  }
  return { day, summary };
}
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
    if (filter === "Available" || filter === "On shelf")
      where.$expr = { $lt: ["$used", "$capacity"] };
    if (filter === "Full" || filter === "All loaned") where.$expr = { $eq: ["$used", "$capacity"] };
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
  if (kind === "Library") await libraryRows(items, inventory);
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
  if (action === "create") {
    if (fields.kind !== "Library" && fields.dailyFine !== undefined)
      fail(400, "Fine rates apply only to books.");
    return Facility.create(fields);
  }
  if (["edit", "archive"].includes(action)) {
    const item = await load(Facility, id, version);
    if (item.kind !== "Library" && fields.dailyFine !== undefined)
      fail(400, "Fine rates apply only to books.");
    if (item.used || (await Allocation.exists({ facility: id, status: "Pending" })))
      conflict("Finish open requests and allocations first.");
    if (action === "archive") item.archived = !item.archived;
    else item.set(fields);
    return item.save();
  }
  let item, entry;
  if (["request", "assign"].includes(action)) {
    item = await load(Facility, id, version);
    if (
      item.archived ||
      (item.used >= item.capacity && !(action === "request" && item.kind === "Library"))
    )
      conflict("No units available.");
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
      if (item.kind === "Library") {
        if (entry.due < today()) conflict("Return the overdue book before borrowing again.");
        if (
          (await Allocation.countDocuments({ facility: item._id, status: "Pending" })) >
          item.capacity - item.used
        )
          conflict("Another reader is waiting for this copy.");
      }
      if (input.due <= entry.due || input.due < today()) fail(400, "Choose a later date.");
      entry.due = input.due;
      return entry.save();
    }
    if (!(await User.exists({ _id: entry.student, role: "student", active: true })))
      conflict("Student account inactive.");
  }
  if (input.due < today()) fail(400, "Choose today or a later date.");
  if (item.archived || item.used >= item.capacity) conflict("No units available.");
  if (item.kind === "Library") {
    const free = item.capacity - item.used;
    const next = await Allocation.find({ facility: item._id, status: "Pending" })
      .sort(queueOrder)
      .limit(free)
      .select("_id")
      .lean();
    if (action === "approve" ? !next.some((r) => entry._id.equals(r._id)) : next.length >= free)
      conflict("Available copies are reserved for earlier requests.");
    entry.dailyFine = item.dailyFine || 0;
  }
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
