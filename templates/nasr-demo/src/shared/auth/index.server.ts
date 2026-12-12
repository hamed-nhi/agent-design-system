import "server-only";
import { readSession } from "./iam.server";
import { requirePermission as checkPermission, requireSession as checkSession } from "./policy";
export const requireSession = () => checkSession(readSession);
export const requirePermission = (permission: string) => checkPermission(readSession, permission);
