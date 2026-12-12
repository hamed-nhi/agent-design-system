export type SessionResult =
  | { status: "authenticated"; expiresAt: number; permissions: string[] }
  | { status: "unauthenticated" | "unconfigured" | "unavailable" };
export type SessionReader = () => Promise<SessionResult>;
export type GuardResult = { status: "allowed" } | { status: "unauthenticated" | "unconfigured" | "unavailable" | "forbidden" };

export async function requireSession(readSession: SessionReader): Promise<GuardResult> {
  let result: SessionResult;
  try { result = await readSession(); } catch { return { status: "unavailable" }; }
  if (result?.status === "unconfigured" || result?.status === "unavailable") return { status: result.status };
  if (result?.status !== "authenticated" || !Number.isFinite(result.expiresAt) || result.expiresAt <= Date.now()) return { status: "unauthenticated" };
  return { status: "allowed" };
}
export async function requirePermission(readSession: SessionReader, permission: string): Promise<GuardResult> {
  let result: SessionResult;
  try { result = await readSession(); } catch { return { status: "unavailable" }; }
  const session = await requireSession(async () => result);
  if (session.status !== "allowed") return session;
  if (result.status !== "authenticated" || !Array.isArray(result.permissions) || !permission || !result.permissions.includes(permission)) return { status: "forbidden" };
  return { status: "allowed" };
}
