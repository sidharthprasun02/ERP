import { useState } from "react";
import { Plus } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button, Card, Badge } from "../../components/ui";
import { Tools, Records } from "../teaching/Controls";
import { useList } from "../teaching/data";
import Action, { Position } from "./Action";
import "./careers.css";

const tabs = { openings: "Opportunities", applications: "Applications", companies: "Companies" };
const filters = {
  openings: ["Open", "Closed"],
  applications: [
    "Applied",
    "Shortlisted",
    "Interview",
    "Offered",
    "Accepted",
    "Declined",
    "Withdrawn",
    "Rejected",
    "Joined",
    "Completed",
  ],
  companies: ["Archived"],
};
const sorts = {
  openings: { createdAt: "Posted", title: "Title", deadline: "Deadline", semester: "Semester" },
  applications: {
    updatedAt: "Last updated",
    createdAt: "Applied",
    status: "Status",
    rollNumber: "Roll number",
  },
  companies: { name: "Company", sector: "Industry", createdAt: "Registered" },
};

function Directory({ view, staff, navigate }) {
  const list = useList("/careers", {
    view,
    sort: Object.keys(sorts[view])[0],
    order: view === "companies" ? "asc" : "desc",
  });
  const [dialog, open] = useState(null);
  const action = (row, key, title) => (
    <button
      type="button"
      className="student-link"
      onClick={() => open({ row, action: key, title })}
    >
      {title}
    </button>
  );
  const columns = {
    companies: {
      Company: (r) => (
        <>
          <strong>{r.name}</strong>
          <p>{r.sector}</p>
        </>
      ),
      Contact: (r) => r.email,
      Actions: (r) => (
        <div className="career-actions">
          {!r.archived && action(r, "post", "Post opportunity")}
          {action(r, "edit", "Edit")}
          {action(r, "archive", r.archived ? "Restore" : "Archive")}
        </div>
      ),
    },
    openings: {
      Opportunity: (r) => <Position row={r} />,
      Eligibility: (r) => (
        <>
          Semester {r.semester}+{!staff && !r.eligible && <p>Enrollment requirement unmet</p>}
        </>
      ),
      Deadline: (r) => (
        <>
          {r.deadline}
          <p>{r.open ? "Open" : "Closed"}</p>
        </>
      ),
      [staff ? "Applicants" : "Status"]: (r) => (staff ? r.count : r.stage || "—"),
      Actions: (r) => (
        <div className="career-actions">
          {action(r, "details", "Details")}
          {staff ? (
            <>
              {r.open && action(r, "close", "Close")}
              {action(r, "extend", r.open ? "Extend" : "Reopen")}
            </>
          ) : (
            r.open && r.eligible && !r.stage && action(r, "apply", "Apply")
          )}
        </div>
      ),
    },
    applications: {
      Opportunity: (r) => <Position row={r.opening} />,
      ...(staff
        ? {
            Applicant: (r) => (
              <>
                <strong>{r.student.name}</strong>
                <p>
                  {r.rollNumber} · {r.student.email}
                </p>
              </>
            ),
          }
        : {}),
      Progress: (r) => (
        <>
          <Badge>{r.status}</Badge>
          {r.history.at(-1).date && <p>{r.history.at(-1).date}</p>}
        </>
      ),
      Actions: (r) =>
        action(
          r,
          staff ? "review" : "respond",
          r.next.length ? (staff ? "Review" : "View & respond") : "View history",
        ),
    },
  };
  return (
    <>
      <div className="career-bar">
        <p>
          {view === "companies"
            ? "Register recruiters and publish opportunities from their company record."
            : view === "applications"
              ? "Follow interviews, offers and joining dates."
              : "Deadlines close at the end of the listed date in India."}
        </p>
        {view === "companies" && (
          <Button onClick={() => open({ action: "register", title: "Register company" })}>
            <Plus size={16} />
            Register company
          </Button>
        )}
        {view === "openings" && staff && (
          <Button onClick={() => navigate("companies")}>Manage companies</Button>
        )}
      </div>
      <Card>
        <Tools
          list={list}
          placeholder={
            view === "companies"
              ? "Company, industry or email"
              : view === "applications" && staff
                ? "Company, job, student or roll number"
                : "Company, job or location"
          }
          filters={filters[view]}
          sorts={sorts[view]}
        >
          {view !== "companies" && (
            <select
              aria-label="Opportunity type"
              value={list.params.kind || ""}
              onChange={(e) => list.change({ kind: e.target.value || undefined })}
            >
              <option value="">All types</option>
              <option>Placement</option>
              <option>Internship</option>
            </select>
          )}
        </Tools>
        <Records
          list={list}
          columns={columns[view]}
          caption={tabs[view]}
          empty={"No matching " + tabs[view].toLowerCase() + "."}
        />
      </Card>
      {dialog && (
        <Action
          dialog={dialog}
          today={list.data?.today}
          close={() => open(null)}
          done={() => {
            open(null);
            if (dialog.action === "apply") navigate("applications");
            else if (dialog.action === "post") navigate("openings");
            else list.reload();
          }}
        />
      )}
    </>
  );
}
export default function Careers() {
  const { can } = useAuth();
  const staff = can("manage", "careers");
  const [view, navigate] = useState("openings");
  return (
    <section className="directory teaching careers">
      <h1>Placements & internships</h1>
      <div className="career-tabs" role="group" aria-label="Careers">
        {Object.entries(tabs)
          .filter(([key]) => staff || key !== "companies")
          .map(([key, label]) => (
            <button key={key} aria-pressed={view === key} onClick={() => navigate(key)}>
              {label}
            </button>
          ))}
      </div>
      <Directory key={view} view={view} staff={staff} navigate={navigate} />
    </section>
  );
}
