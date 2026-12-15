import "dotenv/config";
import { z } from "zod";
export function config(env = process.env) {
  const production = env.NODE_ENV === "production";
  const schema = z.object({
    MAIL_TEST_TO: z.email().optional(),
    RESEND_API_KEY: z.string().trim().optional(),
    MAIL_FROM: z.union([z.email(), z.literal("")]).optional(),
    PORT: z.coerce.number().int().min(1).max(65535).default(4100),
    MONGODB_URI: z.string().regex(/^mongodb(\+srv)?:\/\//),
    JWT_SECRET: z.string().min(32),
    CLIENT_ORIGIN: z
      .string()
      .url()
      .refine((v) => {
        try {
          const url = new URL(v);
          return (
            url.origin === v &&
            (url.protocol === "https:" ||
              (!production &&
                url.protocol === "http:" &&
                ["localhost", "127.0.0.1"].includes(url.hostname)))
          );
        } catch {
          return false;
        }
      }),
  });
  const result = schema.safeParse(env);
  if (!result.success)
    throw new Error(
      "Missing or invalid configuration: " +
        result.error.issues.map((i) => i.path.join(".")).join(", "),
    );
  return { ...result.data, production };
}
