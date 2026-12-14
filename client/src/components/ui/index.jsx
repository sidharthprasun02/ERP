import { useEffect, useRef } from "react";
import { LoaderCircle, X, Layers } from "lucide-react";
export function Brand() {
  return (
    <span className="brand">
      <Layers aria-hidden size={25} />
      Campus OS
    </span>
  );
}
export function Button({ busy = false, children, className = "", disabled, ...props }) {
  return (
    <button
      className={"primary " + className}
      disabled={busy || disabled}
      aria-busy={busy}
      {...props}
    >
      {busy && <LoaderCircle className="animate-spin" size={17} />} {children}
    </button>
  );
}
export function Input({ label, field, error, ...props }) {
  return (
    <label className="field">
      {label}
      <input {...props} {...field} aria-invalid={!!error} />
      {error && <span role="alert">{error.message}</span>}
    </label>
  );
}
export function Select({ label, options, field, ...props }) {
  return (
    <label className="field">
      {label}
      <select {...field} {...props}>
        {options.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Card({ children, className = "" }) {
  return <section className={"card " + className}>{children}</section>;
}
export function Badge({ children }) {
  return <span className="badge">{children}</span>;
}
export function Table({ columns, rows, caption }) {
  return (
    <div className="overflow-x-auto">
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => (
              <th scope="col" key={c.key}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              {columns.map((c) => (
                <td key={c.key} data-label={c.label}>
                  {row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label={title}
    >
      <div className="flex justify-between items-center mb-5">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={onClose}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Toast({ event, dismiss }) {
  useEffect(() => {
    const timer = setTimeout(dismiss, 5500);
    return () => clearTimeout(timer);
  }, [event, dismiss]);
  return (
    <div role="status" className="toast">
      {event.text}
      <button aria-label="Dismiss" onClick={dismiss}>
        <X size={16} />
      </button>
    </div>
  );
}
export function EmptyState({ title, children }) {
  return (
    <Card>
      <h2>{title}</h2>
      <p>{children}</p>
    </Card>
  );
}
export function Skeleton({ text }) {
  return (
    <div role="status" className="center">
      <div className="space-y-4">
        <Brand />
        <div className="pulse animate-pulse" />
        <p>{text}</p>
      </div>
    </div>
  );
}
