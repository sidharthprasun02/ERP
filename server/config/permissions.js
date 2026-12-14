const read = ["read"];
const manage = ["read", "create", "update", "delete"];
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
  fees: manage,
  notices: manage,
  audit: read,
};
export const permissions = {
  super_admin: {
    ...office,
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
    ...academic,
    performance: read,
    attendance: teach,
    marks: teach,
    assignments: manage,
    notices: manage,
  },
  student: {
    ...academic,
    documents: read,
    enrollments: read,
    fees: read,
    assignments: ["read", "submit"],
  },
  accountant: {
    profile: base.profile,
    dashboard: read,
    fees: manage,
    students: read,
    notices: read,
  },
};
export const roles = Object.keys(permissions);
export const managedRoles = {
  super_admin: ["admin", "hod", "faculty", "student", "accountant"],
  admin: ["faculty", "student"],
  hod: ["faculty"],
};
export function can(role, resource, action) {
  const rules = permissions[role];
  return !!rules && Object.hasOwn(rules, resource) && rules[resource].includes(action);
}
