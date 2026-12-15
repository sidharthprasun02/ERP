import { User } from "../models/User.js";
import { hash, randomToken } from "./session.js";

export async function requestRecovery(email, config, send = fetch) {
  const now = new Date();
  const filter = { email, active: true };
  if (
    !config.RESEND_API_KEY ||
    !config.MAIL_FROM ||
    (config.MAIL_TEST_TO && email !== config.MAIL_TEST_TO) ||
    email.endsWith(".test")
  ) {
    await User.updateOne(filter, { $set: { resetRequestedAt: now } });
    return;
  }
  const token = randomToken();
  const resetHash = hash(token);
  const result = await User.updateOne(
    { ...filter, $or: [{ resetExpires: null }, { resetExpires: { $lte: now } }] },
    { $set: { resetRequestedAt: now, resetHash, resetExpires: new Date(+now + 900000) } },
  );
  if (!result.modifiedCount) return;
  // Keep the HTTP response independent of mailbox existence and provider latency.
  async function deliver() {
    try {
      const response = await send("https://api.resend.com/emails", {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
        headers: {
          Authorization: "Bearer " + config.RESEND_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: config.MAIL_FROM,
          to: [email],
          subject: "Reset your Campus OS password",
          text: `Use this private link within 15 minutes to choose a new password:\n${config.CLIENT_ORIGIN}/reset-password#${token}\n\nIf you did not request this, ignore this email.`,
        }),
      });
      if (response.ok) return;
    } catch {
      // Never log request bodies, tokens or provider responses.
    }
    console.warn("Recovery email delivery failed");
    await User.updateOne({ email, resetHash }, { $unset: { resetHash: 1, resetExpires: 1 } });
  }
  void deliver().catch(() => console.warn("Recovery cleanup failed"));
}
