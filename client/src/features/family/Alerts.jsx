import { useEffect, useState } from "react";
import { api, message } from "../../api/http";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../../components/ui";
export default function Alerts() {
  const { announce } = useAuth();
  const [data, set] = useState(null),
    [busy, wait] = useState(false),
    [error, fail] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    api
      .get("/notifications", { signal: controller.signal })
      .then((r) => set(r.data.data))
      .catch((e) => {
        if (!controller.signal.aborted) fail(message(e));
      });
    return () => controller.abort();
  }, []);
  async function toggle() {
    wait(true);
    fail("");
    try {
      const { data: result } = await api.post("/notifications", { enabled: !data.enabled });
      set({ ...data, enabled: result.data.enabled });
      announce(result.data.enabled ? "Email alerts enabled" : "Email alerts disabled");
    } catch (e) {
      fail(message(e));
    } finally {
      wait(false);
    }
  }
  return (
    <div className="flex flex-wrap gap-4 items-center my-5">
      {data &&
        (data.configured || data.enabled ? (
          <>
            <p>Receive a sign-in link by email when new notices are posted.</p>
            <Button busy={busy} onClick={toggle}>
              {data.enabled ? "Turn off email alerts" : "Enable email alerts"}
            </Button>
          </>
        ) : (
          <small>Email alerts are not configured for this campus.</small>
        ))}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
