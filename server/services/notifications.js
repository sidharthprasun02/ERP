import { Subscription, Notice } from "../models/Operations.js";
import { User } from "../models/User.js";
import { noticesFor } from "./operations.js";
import { inboxItems } from "./inbox.js";

// One generic message per subscriber per batch. Never email student records or notice bodies.
export async function dispatch(config, send = fetch) {
  if (config.MAIL_TEST_TO || !config.RESEND_API_KEY || !config.MAIL_FROM) return;
  const cutoff = new Date(Date.now() - 5000);
  const batch = await Subscription.find({
    notices: { $ne: false },
    checked: { $lt: new Date(Date.now() - 60000) },
    $or: [{ retryAfter: null }, { retryAfter: { $lte: new Date() } }],
  })
    .sort({ checked: 1 })
    .limit(15)
    .lean();
  for (const row of batch) {
    const user = await User.findOne({ _id: row.user, active: true, mustChangePassword: false });
    const where = { _id: row._id, checked: row.checked, notices: { $ne: false } };
    const notice =
      user &&
      (await Notice.findOne({
        ...(await noticesFor(user)),
        createdAt: { $gt: row.checked, $lte: cutoff },
        author: { $ne: user._id },
      })
        .sort({ createdAt: -1 })
        .select("_id"));
    if (notice && (await Subscription.exists(where))) {
      const response = await send("https://api.resend.com/emails", {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + config.RESEND_API_KEY,
          "Idempotency-Key": "notice-" + row._id + "-" + row.checked.getTime(),
        },
        body: JSON.stringify({
          from: config.MAIL_FROM,
          to: [user.email],
          subject: "New Campus OS announcements",
          text:
            "Sign in to read new announcements at " +
            config.CLIENT_ORIGIN +
            "/notices. You can turn off email alerts on that page.",
        }),
      });
      if (!response.ok) {
        if (response.status === 429 || response.status >= 500)
          throw new Error("Notification service unavailable");
        await Subscription.updateOne(where, {
          $set: { retryAfter: new Date(Date.now() + 3600000) },
        });
        console.warn("Email delivery rejected", response.status);
        continue;
      }
    }
    await Subscription.updateOne(where, { $set: { checked: cutoff } });
  }
}
export async function dispatchReminders(config, send = fetch, now = new Date()) {
  const local = new Date(+now + 19800000);
  if (config.MAIL_TEST_TO || !config.RESEND_API_KEY || !config.MAIL_FROM || local.getUTCHours() < 8)
    return;
  const day = local.toISOString().slice(0, 10);
  for (let i = 0; i < 10; i++) {
    const digestLease = new Date(+now + 120000);
    const row = await Subscription.findOneAndUpdate(
      {
        digest: true,
        digestDay: { $ne: day },
        $and: [
          { $or: [{ digestLease: null }, { digestLease: { $lte: now } }] },
          { $or: [{ digestCheck: null }, { digestCheck: { $lte: new Date(+now - 3600000) } }] },
        ],
      },
      { $set: { digestLease } },
      { sort: { digestCheck: 1 } },
    );
    if (!row) return;
    const where = { _id: row._id, digest: true, digestLease };
    const updates = { digestCheck: now };
    try {
      const user = await User.findOne({ _id: row.user, active: true, mustChangePassword: false });
      if (
        user &&
        (await inboxItems(user, true)).some((r) => !r.read) &&
        (await Subscription.exists(where))
      ) {
        const result = await send("https://api.resend.com/emails", {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer " + config.RESEND_API_KEY,
            "Idempotency-Key": "reminder-" + row.user + "-" + day,
          },
          body: JSON.stringify({
            from: config.MAIL_FROM,
            to: [user.email],
            subject: "Campus OS reminders",
            text:
              "Sign in to review reminders and manage email preferences at " +
              config.CLIENT_ORIGIN +
              "/inbox",
          }),
        });
        if (!result.ok) throw new Error("Reminder delivery delayed");
        updates.digestDay = day;
      }
    } finally {
      await Subscription.updateOne(where, { $set: updates, $unset: { digestLease: 1 } });
    }
  }
}
export function startNotifications(config) {
  if (config.MAIL_TEST_TO || !config.RESEND_API_KEY || !config.MAIL_FROM) return;
  async function run() {
    try {
      await dispatch(config);
    } catch {
      console.warn("Email alerts delayed. Check provider configuration and limits.");
    }
    try {
      await dispatchReminders(config);
    } catch {
      console.warn("Email reminders delayed.");
    }
    setTimeout(run, 60000).unref();
  }
  void run();
}
