// Mock auth (MASTER.md §3): simulates latency and errors. Swap for the real API later.
import type { LoginValues, SignupValues } from "./validations/auth";

export type AuthResult = { ok: true; name: string } | { ok: false; error: string };

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Use "taken@example.com" to see the "already in use" error. */
export async function signUp(values: Omit<SignupValues, "terms">): Promise<AuthResult> {
  await wait(1200);
  if (values.email.toLowerCase() === "taken@example.com") {
    return { ok: false, error: "That email is already in use. Try logging in instead." };
  }
  return { ok: true, name: values.name.trim() };
}

/**
 * Mock log-in. Test cases: "unknown@example.com" → no account;
 * password "wrongpass1" → mismatch. Anything else valid succeeds.
 */
export async function logIn(values: Omit<LoginValues, "remember">): Promise<AuthResult> {
  await wait(1000);
  if (values.email.toLowerCase() === "unknown@example.com") {
    return { ok: false, error: "We couldn't find an account with that email." };
  }
  if (values.password === "wrongpass1") {
    return { ok: false, error: "That email and password don't match." };
  }
  const local = values.email.split("@")[0] ?? "";
  const name = local.charAt(0).toUpperCase() + local.slice(1);
  return { ok: true, name };
}
