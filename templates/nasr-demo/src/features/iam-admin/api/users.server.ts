import "server-only";
import { apiRequest } from "../../../shared/api/server-client";

export async function getUser(userId: string) {
  const result = await apiRequest({ kind: "user", userId });
  if (result.status === "pending") return { status: "unavailable" } as const;
  if (result.status !== "ok") return result;

  const user = result.value;
  if (!user || typeof user !== "object" || !("userId" in user) || typeof user.userId !== "string" ||
      user.userId.toLowerCase() !== userId.toLowerCase() ||
      !("enabled" in user) || typeof user.enabled !== "boolean" ||
      !("lifecycleVersion" in user) || typeof user.lifecycleVersion !== "number" ||
      !Number.isSafeInteger(user.lifecycleVersion) || user.lifecycleVersion < 1) {
    return { status: "unavailable" } as const;
  }
  return {
    status: "ok",
    user: {
      id: user.userId,
      enabled: user.enabled,
      lifecycleVersion: user.lifecycleVersion,
      name: "displayName" in user && typeof user.displayName === "string" ? user.displayName : "",
      email: "email" in user && typeof user.email === "string" ? user.email : "",
    },
  } as const;
}

export async function provisionUser(email: string, displayName: string | null, idempotencyKey: string) {
  return apiRequest({ kind: "provision", email, displayName, idempotencyKey });
}

export async function updateUserLifecycle(userId: string, status: "Enabled" | "Disabled", lifecycleVersion: number) {
  return apiRequest({ kind: "lifecycle", userId, status, lifecycleVersion });
}
