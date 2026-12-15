import { Router } from "express";
import { z } from "zod";
import { id } from "../config/academicValidation.js";
import { checkPermission } from "../middleware/auth.js";
import { kinds, states } from "../models/Campus.js";
import { catalog, manage, libraryReport } from "../services/campus.js";
import { mutate } from "../services/registrar.js";
import { validate, ok, fail } from "../utils/http.js";
export const campus = Router();
campus.get("/campus/library/report", checkPermission("campus", "manage"), async (req, res) =>
  ok(res, await libraryReport()),
);
const kind = z.enum(kinds);
const common = {
  kind,
  page: z.coerce.number().int().min(1).max(100000).default(1),
  size: z.coerce.number().int().min(1).max(50).default(20),
  q: z.string().trim().max(80).default(""),
  order: z.enum(["asc", "desc"]).default("asc"),
};
const query = z.discriminatedUnion("view", [
  z.strictObject({
    ...common,
    view: z.literal("catalog"),
    filter: z.enum(["Available", "Full", "Archived", "On shelf", "All loaned"]).optional(),
    sort: z.enum(["name", "code", "capacity"]).default("name"),
  }),
  z.strictObject({
    ...common,
    view: z.literal("activity"),
    filter: z.enum([...states, "Overdue"]).optional(),
    sort: z.enum(["createdAt", "due", "status", "unit"]).default("createdAt"),
  }),
]);
campus.get("/campus", checkPermission("campus", "read"), async (req, res) => {
  const result = query.safeParse(req.query);
  if (!result.success) fail(400, "Invalid service query.");
  ok(res, await catalog(req.user, result.data));
});
const text = (n) => z.string().trim().min(1).max(n);
const detail = {
  name: text(120),
  details: text(400),
  capacity: z.number().int().min(1).max(1000),
  dailyFine: z.number().int().min(0).max(1000).optional(),
};
const version = z.number().int().nonnegative();
const due = z.iso.date();
const actions = {
  create: [
    "manage",
    {
      kind,
      code: text(32).regex(/^[a-z0-9_-]+$/i, "Use letters, numbers, hyphens or underscores."),
      ...detail,
    },
  ],
  edit: ["manage", { version, ...detail }],
  archive: ["manage", { version }],
  request: ["request", { version }],
  cancel: ["request", { version }],
  assign: ["allocate", { version, due, email: z.email().max(254).toLowerCase() }],
  approve: ["allocate", { version, due }],
  decline: ["allocate", { version, decision: text(240) }],
  renew: ["allocate", { version, due }],
  close: ["allocate", { version }],
};
for (const [action, [permission, fields]] of Object.entries(actions)) {
  campus.post(
    action === "create" ? "/campus" : "/campus/:id/" + action,
    checkPermission("campus", permission),
    validate(z.strictObject(fields)),
    async (req, res) => {
      if (action !== "create" && !id.safeParse(req.params.id).success)
        fail(400, "Invalid identifier.");
      const data = await mutate(async () => ({
        id: (await manage(req.user, action, req.params.id, req.body)).id,
      }));
      ok(res, data, action === "create" ? 201 : 200);
    },
  );
}
