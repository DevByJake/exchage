import { z } from "zod";

/**
 * Server-only environment (MASTER.md §4c). Validated lazily on first use so
 * pages that never talk to the backend still build without it.
 */
const serverEnvSchema = z.object({
  BACKEND_API_URL: z.url({ error: "BACKEND_API_URL must be a full URL, e.g. https://api.example.com" }),
});

type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid server environment: ${parsed.error.issues.map((i) => i.message).join("; ")}`);
  }
  cached = { BACKEND_API_URL: parsed.data.BACKEND_API_URL.replace(/\/$/, "") };
  return cached;
}
