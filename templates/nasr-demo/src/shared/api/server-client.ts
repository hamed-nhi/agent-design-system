import "server-only";
import { randomUUID } from "node:crypto";
import { readDemoSession } from "../auth/iam.server";

type AdminRequest =
  | { kind: "users"; query: URLSearchParams }
  | { kind: "roles" }
  | { kind: "user"; userId: string }
  | { kind: "provision"; email: string; displayName: string | null; idempotencyKey: string }
  | { kind: "lifecycle"; userId: string; status: "Enabled" | "Disabled"; lifecycleVersion: number };

export type AdminFailure = { status: "unauthenticated" | "forbidden" | "unconfigured" | "unavailable" | "service-auth-rejected" |
  "not-found" | "conflict" | "invalid" | "rate-limited" };
export type AdminResult = { status: "ok"; value: unknown } | { status: "pending" } | AdminFailure;

const userIdPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
export const isUserId = (value: string) => userIdPattern.test(value);

export async function userManagementAccess() {
  return (await readDemoSession()) ? "allowed" : "unauthenticated";
}

export async function apiRequest(request: AdminRequest): Promise<AdminResult> {
  const session = await readDemoSession();
  if (!session) return { status: "unauthenticated" };
  const { users, createdUsers } = session;

  switch (request.kind) {
    case "roles":
      return { status: "ok", value: [
        { roleId: "demo-admin", name: "مدیر نمونه", status: "فعال", permissions: ["iam.users.read", "iam.users.manage"] },
        { roleId: "demo-reader", name: "مشاهده‌گر نمونه", status: "فعال", permissions: ["iam.users.read"] },
      ] };
    case "users": {
      const search = (request.query.get("search") ?? "").toLowerCase();
      const enabled = request.query.get("enabled");
      const page = Number(request.query.get("page"));
      const pageSize = Number(request.query.get("pageSize"));
      const filtered = users.filter((user) =>
        (enabled === null || String(user.enabled) === enabled) &&
        (user.email.toLowerCase().includes(search) || (user.displayName ?? "").toLowerCase().includes(search)));
      return { status: "ok", value: { items: filtered.slice((page - 1) * pageSize, page * pageSize), totalPages: Math.ceil(filtered.length / pageSize) } };
    }
    case "provision": {
      const existing = createdUsers.get(request.idempotencyKey);
      if (existing) {
        return existing.email === request.email && existing.displayName === request.displayName
          ? { status: "ok", value: existing } : { status: "conflict" };
      }
      if (users.some(({ email }) => email.toLowerCase() === request.email.toLowerCase())) return { status: "conflict" };
      const user = { userId: randomUUID(), email: request.email, displayName: request.displayName, enabled: true, lifecycleVersion: 1 };
      users.unshift(user);
      createdUsers.set(request.idempotencyKey, user);
      return { status: "ok", value: user };
    }
    case "user":
    case "lifecycle": {
      const user = users.find(({ userId }) => userId === request.userId.toLowerCase());
      if (!user) return { status: "not-found" };
      if (request.kind === "lifecycle") {
        if (user.lifecycleVersion !== request.lifecycleVersion) return { status: "conflict" };
        user.enabled = request.status === "Enabled";
        user.lifecycleVersion++;
      }
      return { status: "ok", value: user };
    }
  }
}
