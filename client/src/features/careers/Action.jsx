import { useState } from "react";
import { Button, Input, Modal } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { api, message } from "../../api/http";
import { date } from "../operations/menu";

export function Position({ row }) {
  return (
    <div className="position">
      <strong>{row.title}</strong>
      <p>
        {row.company.name} · {row.location}
      </p>
      <small>
        {row.kind} · {row.compensation}
      </small>
    </div>
  );
}
function History({ row }) {
  return (
    <>
      <h2>Application</h2>
      <p>
        {row.student?.name} · {row.rollNumber} · Semester {row.semester}
      </p>
      <p className="career-copy">{row.statement}</p>
      {row.portfolio && (
        <a className="student-link" href={row.portfolio} rel="noopener noreferrer" target="_blank">
          View portfolio ↗
        </a>
      )}
      <ol className="career-history">
        {row.history.map((event, i) => (
          <li key={i}>
            <strong>{event.status}</strong> · {date(event.at)}
            {event.date && (
              <p>
                {event.status === "Interview" ? "Interview date" : "Effective date"} · {event.date}
              </p>
            )}
            <p className="career-copy">{event.note}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
export default function Action({ dialog, today, done, close }) {
  const { action, row, title } = dialog;
  const { announce } = useAuth();
  const [busy, setBusy] = useState(false),
    [error, fail] = useState(""),
    [stage, choose] = useState("");
  const field = (name, label, maxLength, options = {}) => (
    <Input
      name={name}
      label={label}
      required
      maxLength={maxLength}
      defaultValue={action === "edit" ? row[name] : ""}
      {...options}
    />
  );
  const area = (name, label, maxLength) => (
    <label className="field">
      {label}
      <textarea name={name} rows={4} required maxLength={maxLength} />
    </label>
  );
  const position = row?.opening || (row?.title ? row : null);
  const review = action === "review" || action === "respond";
  const dateRequired = ["Joined", "Completed", "Interview"].includes(stage);
  async function save(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    if (row) values.version = row.__v;
    if (values.semester) values.semester = Number(values.semester);
    if (!values.portfolio) delete values.portfolio;
    setBusy(true);
    fail("");
    try {
      await api.post(row ? "/careers/" + row._id + "/" + action : "/careers", values);
      announce(action === "apply" ? "Application sent to the placement office" : "Careers updated");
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
      <form className="career-form" onSubmit={save}>
        {position && (
          <>
            <Position row={position} />
            <p className="career-copy">{position.description}</p>
          </>
        )}
        {row?.opening && <History row={row} />}
        {["register", "edit"].includes(action) && (
          <>
            {field("name", "Company name", 100)}
            {field("sector", "Industry", 80)}
            {field("email", "Recruiter email · office only", 254, { type: "email" })}
          </>
        )}
        {action === "post" && (
          <>
            <strong>{row.name}</strong>
            <label className="field">
              Opportunity
              <select name="kind">
                <option>Placement</option>
                <option>Internship</option>
              </select>
            </label>
            {field("title", "Job title", 120)}
            {field("location", "Location or remote", 100)}
            {field("compensation", "Salary or stipend and pay period", 100)}
            {field("semester", "Minimum semester", undefined, { type: "number", min: 1, max: 16 })}
            {area("description", "Responsibilities, duration and requirements", 2000)}
          </>
        )}
        {["post", "extend"].includes(action) &&
          field("deadline", "Apply through · IST", undefined, { type: "date", min: today })}
        {action === "archive" && (
          <p>
            {row.archived ? "Restore" : "Archive"} {row.name}? Existing applications will be
            retained.
          </p>
        )}
        {action === "close" && (
          <p>
            New applications will stop immediately. Existing applications remain available for
            review.
          </p>
        )}
        {action === "apply" && (
          <>
            {area("statement", "Relevant skills, projects and experience", 1500)}
            {field("portfolio", "Portfolio or résumé link (optional)", 500, {
              type: "url",
              placeholder: "https://",
              pattern: "https://.+",
              required: false,
            })}
            <p>
              The placement office will see your application and contact details. You can apply once
              per opening.
            </p>
          </>
        )}
        {review && row.next.length > 0 && (
          <>
            <label className="field">
              Next step
              <select required name="status" value={stage} onChange={(e) => choose(e.target.value)}>
                <option value="">Choose a decision</option>
                {row.next.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            {dateRequired &&
              field(
                "date",
                stage === "Interview" ? "Interview date" : "Effective date",
                undefined,
                { type: "date", ...(stage === "Interview" ? { min: today } : { max: today }) },
              )}
            {area(
              "note",
              stage === "Interview"
                ? "Time (IST), location and instructions"
                : "Note shared with student and office",
              600,
            )}
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {action === "details" || (review && !row.next.length) ? (
          <Button type="button" onClick={close}>
            Done
          </Button>
        ) : (
          <Button busy={busy} type="submit">
            {review ? "Confirm decision" : title}
          </Button>
        )}
      </form>
    </Modal>
  );
}
