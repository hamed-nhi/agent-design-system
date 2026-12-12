import "server-only";
import { apiRequest, isUserId } from "../../../shared/api/server-client";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown) {
  return typeof value === "string" && value ? value : "—";
}

export async function listUsers(page: number, search: string, enabled?: boolean) {
  const query = new URLSearchParams({ page: String(page), pageSize: "20" });
  if (search) query.set("search", search);
  if (enabled !== undefined) query.set("enabled", String(enabled));
  const result = await apiRequest({ kind: "users", query });
  if (result.status === "pending") return { status: "unavailable" } as const;
  if (result.status !== "ok") return result;

  const data = result.value;
  if (!isRecord(data) || !Array.isArray(data.items) ||
      typeof data.totalPages !== "number" || !Number.isSafeInteger(data.totalPages) || data.totalPages < 0 ||
      !data.items.every(row => isRecord(row) && typeof row.userId === "string" && isUserId(row.userId) && typeof row.enabled === "boolean")) {
    if (process.env.NODE_ENV === "development") console.warn("[3i] Users list response has an unexpected schema");
    return { status: "unavailable" } as const;
  }
  const rows = data.items.map(row => ({
    id: row.userId as string,
    name: text(row.displayName),
    email: text(row.email),
    enabled: row.enabled === true,
  }));
  return { status: "ok", rows, totalPages: data.totalPages } as const;
}

export async function listRoles() {
  const result = await apiRequest({ kind: "roles" });
  if (result.status === "pending") return { status: "unavailable" } as const;
  if (result.status !== "ok") return result;

  const rows = result.value;
  if (!Array.isArray(rows) || !rows.every(row => isRecord(row) && typeof row.roleId === "string" &&
      (row.permissions == null || (Array.isArray(row.permissions) && row.permissions.every((value: unknown) => typeof value === "string"))))) {
    return { status: "unavailable" } as const;
  }
  return {
    status: "ok",
    rows: rows.map(row => ({
      id: row.roleId as string,
      name: text(row.name),
      state: text(row.status),
      permissions: Array.isArray(row.permissions) ? row.permissions as string[] : [],
    })),
  } as const;
}
