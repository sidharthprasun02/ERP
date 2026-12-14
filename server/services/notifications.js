import { Subscription, Notice } from "../models/Operations.js";
import { User } from "../models/User.js";
import { noticesFor } from "./operations.js";

// One generic message per subscriber per batch. Never email student records or notice bodies.
export async function dispatch(config, send = fetch) {
  if (!config.RESEND_API_KEY || !config.MAIL_FROM) return;
  const cutoff = new Date(Date.now() - 5000);
  const batch = await Subscription.find({
    checked: { $lt: new Date(Date.now() - 60000) },
    $or: [{ retryAfter: null }, { retryAfter: { $lte: new Date() } }],
  })
    .sort({ checked: 1 })
    .limit(15)
    .lean();
  for (const row of batch) {
    const user = await User.findOne({ _id: row.user, active: true, mustChangePassword: false });
    const where = { _id: row._id, checked: row.checked };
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
export function startNotifications(config) {
  if (!config.RESEND_API_KEY || !config.MAIL_FROM) return;
  async function run() {
    try {
      await dispatch(config);
    } catch {
      console.warn("Email alerts delayed. Check provider configuration and limits.");
    }
    setTimeout(run, 60000).unref();
  }
  void run();
}
