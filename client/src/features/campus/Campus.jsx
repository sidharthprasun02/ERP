import { useState, createElement } from "react";
import { BookOpen, BedDouble, BusFront, Plus } from "lucide-react";
import { Button, Card, Badge, Modal, Input } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { Records, Tools } from "../teaching/Controls";
import { useList } from "../teaching/data";
import { api, message } from "../../api/http";
import "./campus.css";
import { Pass } from "../registry/Document";
import Library from "./Library";
import { useSearchParams } from "react-router-dom";

const services = {
  Library: {
    icon: BookOpen,
    item: "book",
    unit: "Copy",
    capacity: "Copies",
    description: "Author, edition and shelf",
    end: "Return by",
    close: "Return book",
    activity: "Loans",
    hint: "Reserve a copy even when all copies are out. Check Loans & requests for your place in line.",
  },
  Hostel: {
    icon: BedDouble,
    item: "room",
    unit: "Bed",
    capacity: "Beds",
    description: "Building, floor and amenities",
    end: "Check out by",
    close: "Check out",
    activity: "Stays",
    hint: "Compare rooms and track your bed assignment.",
  },
  Transport: {
    icon: BusFront,
    item: "route",
    unit: "Seat",
    capacity: "Seats",
    description: "Vehicle, stops and departure times (IST)",
    end: "Pass valid through",
    close: "Release seat",
    activity: "Passes",
    hint: "Find a route and check your assigned seat and pass dates.",
  },
};
function Editor({ kind, dialog, close, done, today }) {
  const { action, row, title } = dialog;
  const [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const { announce } = useAuth();
  const service = services[kind],
    item = row?.facility || row;
  const field = (name, label, props = {}) => (
    <Input required name={name} label={label} defaultValue={row?.[name] ?? ""} {...props} />
  );
  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (values.capacity) values.capacity = Number(values.capacity);
    if (values.dailyFine !== undefined) values.dailyFine = Number(values.dailyFine);
    if (action === "create") values.kind = kind;
    else values.version = row.__v;
    setBusy(true);
    fail("");
    try {
      await api.post(action === "create" ? "/campus" : "/campus/" + row._id + "/" + action, values);
      announce(action === "request" ? "Request sent to the office" : "Campus records updated");
      done();
    } catch (e) {
      fail(message(e));
      setBusy(false);
    }
  }
  return (
    <Modal
      title={title}
      onClose={() => {
        if (!busy) close();
      }}
    >
      <form className="campus-form" onSubmit={save}>
        {item && (
          <strong>
            {item.code} · {item.name}
          </strong>
        )}
        {row?.student?.name && (
          <p>
            {row.student.name} · {row.student.email}
          </p>
        )}
        {action === "create" &&
          field("code", "Unique code", {
            maxLength: 32,
            pattern: "[A-Za-z0-9_\\-]+",
            placeholder: "Letters, digits, hyphens or underscores",
          })}
        {["create", "edit"].includes(action) && (
          <>
            {field("name", kind === "Library" ? "Title" : "Name", { maxLength: 120 })}
            <label className="field">
              {service.description}
              <textarea
                name="details"
                required
                maxLength={400}
                rows={3}
                defaultValue={row?.details}
              />
            </label>
            {field("capacity", service.capacity, { type: "number", min: 1, max: 1000 })}
            {kind === "Library" &&
              field("dailyFine", "Overdue estimate · ₹ per day", {
                type: "number",
                min: 0,
                max: 1000,
                defaultValue: row?.dailyFine ?? 0,
              })}
          </>
        )}
        {action === "assign" && field("email", "Student email", { type: "email", maxLength: 254 })}
        {["assign", "approve", "renew"].includes(action) && (
          <>
            {action === "renew" && <p>Current end date · {row.due}</p>}
            {field("due", service.end, { type: "date", defaultValue: "", min: today })}
            {action !== "renew" && (
              <p>The system assigns the first available {service.unit.toLowerCase()}.</p>
            )}
          </>
        )}
        {action === "decline" && field("decision", "Reason shown to student", { maxLength: 240 })}
        {action === "close" && (
          <p>
            {service.unit} {row.unit} will become available immediately.
          </p>
        )}
        {action === "request" && (
          <p>
            {kind === "Library"
              ? "Reservations are served in order. Visit the library when a copy is ready. Late return estimate ₹" +
                (row.dailyFine || 0) +
                " per day."
              : "The office will review your request. Availability can change before approval."}
          </p>
        )}
        {action === "archive" && (
          <p>
            {row.archived
              ? "Restore this entry to the student catalog."
              : "Hide this entry from the catalog and retain its history."}
          </p>
        )}
        {error && <p role="alert">{error}</p>}
        <Button type="submit" busy={busy}>
          {title}
        </Button>
      </form>
    </Modal>
  );
}
function Panel({ kind, view, switchView }) {
  const { can } = useAuth();
  const staff = can("manage", "campus"),
    inventory = view === "catalog",
    service = services[kind];
  const list = useList("/campus", {
    kind,
    view,
    sort: inventory ? "name" : "createdAt",
    order: inventory ? "asc" : "desc",
  });
  const [dialog, open] = useState(null);
  const act = (row, action, title) => (
    <button type="button" className="student-link" onClick={() => open({ row, action, title })}>
      {title}
    </button>
  );
  const describe = (r) => (
    <div className="campus-description">
      <strong>{r.name}</strong>
      <p>
        {r.code} · {r.details}
      </p>
    </div>
  );
  const columns = inventory
    ? {
        [kind]: describe,
        Availability: (r) => (
          <>
            {r.archived ? (
              <Badge>Archived</Badge>
            ) : (
              <>
                <strong>
                  {kind === "Library" ? Math.max(0, r.free - r.waiting) : r.capacity - r.used} of{" "}
                  {r.capacity} available
                </strong>
                {kind === "Library" && (
                  <p>
                    {r.waiting} reserved · ₹{r.dailyFine || 0}/day overdue
                  </p>
                )}
                <progress aria-label={r.name + " units in use"} value={r.used} max={r.capacity} />
              </>
            )}
          </>
        ),
        Actions: (r) => (
          <div className="campus-actions">
            {staff ? (
              <>
                {!r.archived &&
                  r.used + (r.waiting || 0) < r.capacity &&
                  act(
                    r,
                    "assign",
                    kind === "Library" ? "Issue book" : "Assign " + service.unit.toLowerCase(),
                  )}
                {!r.archived && !r.used && !r.waiting && act(r, "edit", "Edit")}
                {!r.used && !r.waiting && act(r, "archive", r.archived ? "Restore" : "Archive")}
              </>
            ) : r.mine ? (
              <button className="student-link" onClick={switchView}>
                {r.mine} →
              </button>
            ) : kind === "Library" ? (
              act(r, "request", r.free > r.waiting ? "Reserve book" : "Join waitlist")
            ) : r.used === r.capacity ? (
              "Full"
            ) : (
              act(r, "request", "Request " + service.item)
            )}
          </div>
        ),
      }
    : {
        [kind]: (r) => describe(r.facility),
        ...(staff
          ? {
              Student: (r) => (
                <>
                  <strong>{r.student.name}</strong>
                  <p>{r.student.email}</p>
                </>
              ),
            }
          : {}),
        Status: (r) => (
          <>
            <Badge>{r.status === "Active" && r.due < list.data.today ? "Overdue" : r.status}</Badge>
            {r.unit && (
              <p>
                {service.unit} {r.unit}
              </p>
            )}
            {r.decision && <p>{r.decision}</p>}
            {r.position && (
              <p>
                {r.ready ? "Ready for issue" : "Waiting"} · #{r.position}
              </p>
            )}
            {r.lateDays > 0 && (
              <p>
                {r.lateDays} days late · ₹{r.fine} estimated
              </p>
            )}
          </>
        ),
        Dates: (r) => (
          <>
            <p>
              Requested{" "}
              {new Date(r.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}
            </p>
            {r.issued && <p>Issued {r.issued}</p>}
            {r.due && (
              <p>
                {service.end} {r.due}
              </p>
            )}
            {r.closed && <p>Closed {r.closed}</p>}
          </>
        ),
        Actions: (r) => (
          <div className="campus-actions">
            {r.status === "Active" && r.due >= list.data.today && (
              <Pass row={r} unit={service.unit} />
            )}
            {r.status === "Pending" &&
              (staff ? (
                <>
                  {(kind !== "Library" || r.ready) &&
                    act(r, "approve", kind === "Library" ? "Issue reserved copy" : "Approve")}
                  {act(r, "decline", "Decline")}
                </>
              ) : (
                act(r, "cancel", "Cancel request")
              ))}
            {staff && r.status === "Active" && (
              <>
                {(kind !== "Library" || (r.due >= list.data.today && r.waiting <= r.free)) &&
                  act(r, "renew", "Extend date")}
                {act(r, "close", service.close)}
              </>
            )}
          </div>
        ),
      };
  return (
    <>
      <div className="campus-toolbar">
        <div className="campus-toggle">
          {["catalog", "activity"].map((v) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => {
                if (view !== v) switchView();
              }}
            >
              {v === "catalog" ? "Catalog" : service.activity + " & requests"}
            </button>
          ))}
        </div>
        {kind === "Library" && <Library staff={staff} />}
        {staff && inventory && (
          <Button onClick={() => open({ action: "create", title: "Add " + service.item })}>
            <Plus size={16} /> Add {service.item}
          </Button>
        )}
      </div>
      <Card>
        <Tools
          list={list}
          placeholder={
            inventory
              ? "Name, details or code"
              : staff
                ? "Student, email or resource"
                : "Name, details or code"
          }
          filters={
            inventory
              ? [
                  ...(kind === "Library" ? ["On shelf", "All loaned"] : ["Available", "Full"]),
                  ...(staff ? ["Archived"] : []),
                ]
              : ["Pending", "Active", "Overdue", "Closed", "Declined", "Cancelled"]
          }
          sorts={
            inventory
              ? { name: "Name", code: "Code", capacity: service.capacity }
              : { createdAt: "Requested", status: "Status", due: "End date", unit: service.unit }
          }
        />
        <Records
          list={list}
          columns={columns}
          caption={kind + " · " + view}
          empty={
            inventory ? "No matching catalog entries." : "No matching requests or allocations."
          }
        />
      </Card>
      {dialog && (
        <Editor
          kind={kind}
          dialog={dialog}
          today={list.data?.today}
          close={() => open(null)}
          done={() => {
            open(null);
            if (dialog.action === "request" || dialog.action === "assign") switchView();
            else list.reload();
          }}
        />
      )}
    </>
  );
}
export default function Campus() {
  const [params] = useSearchParams();
  const [kind, setKind] = useState("Library"),
    [view, setView] = useState(params.get("view") === "loans" ? "activity" : "catalog");
  const { can } = useAuth();
  return (
    <section className="directory teaching campus">
      <h1>Campus services</h1>
      <nav className="campus-nav" aria-label="Services">
        {Object.entries(services).map(([key, s]) => (
          <button
            key={key}
            aria-pressed={kind === key}
            onClick={() => {
              setKind(key);
              setView("catalog");
            }}
          >
            {createElement(s.icon, { size: 20 })}
            {key}
          </button>
        ))}
      </nav>
      <p>
        {can("manage", "campus")
          ? "Manage availability, review requests and track overdue allocations."
          : services[kind].hint}
      </p>
      <Panel
        key={kind + view}
        kind={kind}
        view={view}
        switchView={() => setView(view === "catalog" ? "activity" : "catalog")}
      />
    </section>
  );
}
