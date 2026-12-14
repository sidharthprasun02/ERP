const read = ["read"];
const manage = ["read", "create", "update", "delete"];
const finance = [...manage, "review", "report"];
const teach = ["read", "create", "update"];
const base = {
  profile: ["read", "update"],
  dashboard: read,
  notices: read,
  timetable: read,
  courses: read,
};
const academic = { ...base, attendance: read, marks: read, assignments: read };
const office = {
  careers: ["read", "manage", "review"],
  family: ["read", "link", "revoke"],
  campus: ["read", "manage", "allocate"],
  exams: ["read", "schedule", "publish", "hold", "report"],
  administration: teach,
  performance: read,
  ...academic,
  users: manage,
  students: manage,
  faculty: manage,
  departments: manage,
  programs: manage,
  courses: manage,
  enrollments: manage,
  fees: finance,
  notices: manage,
  audit: read,
};
export const permissions = {
  super_admin: {
    ...office,
    exams: [...office.exams, "score", "submit", "approve", "resolve"],
    admins: manage,
    heads: manage,
    settings: ["read", "update"],
    timetable: manage,
    attendance: manage,
    marks: manage,
    assignments: manage,
  },
  admin: office,
  hod: {
    exams: ["read", "schedule", "approve", "resolve", "report"],
    performance: read,
    ...academic,
    users: manage,
    departments: read,
    programs: read,
    enrollments: read,
    faculty: manage,
    courses: manage,
    timetable: manage,
    reports: read,
    students: read,
    notices: manage,
  },
  faculty: {
    exams: ["read", "score", "submit", "report"],
    ...academic,
    performance: read,
    attendance: teach,
    marks: teach,
    assignments: manage,
    notices: manage,
  },
  student: {
    insights: read,
    careers: ["read", "apply", "respond"],
    campus: ["read", "request"],
    exams: ["read", "request"],
    ...academic,
    documents: read,
    enrollments: read,
    fees: ["read", "request"],
    assignments: ["read", "submit"],
  },
  accountant: {
    profile: base.profile,
    dashboard: read,
    fees: finance,
    students: read,
    notices: read,
  },
  parent: { profile: base.profile, dashboard: read, notices: read, family: read },
};
export const roles = Object.keys(permissions);
export const managedRoles = {
  super_admin: ["admin", "hod", "faculty", "student", "accountant", "parent"],
  admin: ["faculty", "student", "parent"],
  hod: ["faculty"],
};
export function can(role, resource, action) {
  const rules = permissions[role];
  return !!rules && Object.hasOwn(rules, resource) && rules[resource].includes(action);
}
