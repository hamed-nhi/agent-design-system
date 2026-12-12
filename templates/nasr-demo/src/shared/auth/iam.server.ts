import "server-only";
import { cookies } from "next/headers";
import { randomUUID } from "node:crypto";
import type { SessionResult } from "./policy";

const cookieName = "nasr-demo-session";
const lifetime = 60 * 60;
export const demoAdminScope = "iam.admin";

export type DemoUser = {
  userId: string;
  displayName: string | null;
  email: string;
  enabled: boolean;
  lifecycleVersion: number;
};

type DemoSession = { expiresAt: number; csrf: string; users: DemoUser[]; createdUsers: Map<string, DemoUser> };
const globalDemo = globalThis as typeof globalThis & { nasrDemoSessions?: Map<string, DemoSession> };
const sessions = globalDemo.nasrDemoSessions ??= new Map<string, DemoSession>();

const seed: DemoUser[] = [
  { userId: "00000000-0000-4000-8000-000000000001", displayName: "آزاده نمونه", email: "azadeh@example.test", enabled: true, lifecycleVersion: 1 },
  { userId: "00000000-0000-4000-8000-000000000002", displayName: "آرمان نمونه", email: "arman@example.test", enabled: false, lifecycleVersion: 1 },
  { userId: "00000000-0000-4000-8000-000000000003", displayName: "سارا نمونه", email: "sara@example.test", enabled: true, lifecycleVersion: 1 },
];

export async function readDemoSession(): Promise<DemoSession | null> {
  const id = (await cookies()).get(cookieName)?.value;
  const session = id ? sessions.get(id) : undefined;
  return session && session.expiresAt > Date.now() ? session : null;
}

export async function readSession(): Promise<SessionResult> {
  const session = await readDemoSession();
  return session ? { status: "authenticated", expiresAt: session.expiresAt, permissions: [demoAdminScope] } : { status: "unauthenticated" };
}

export async function loginStart(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && origin !== `http://${host}` && origin !== `https://${host}`) {
    return new Response(null, { status: 403 });
  }
  const cookieStore = await cookies();
  const previous = cookieStore.get(cookieName)?.value;
  if (previous) sessions.delete(previous);
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(id);
  }

  const id = randomUUID();
  sessions.set(id, { expiresAt: now + lifetime * 1000, csrf: randomUUID(), users: structuredClone(seed), createdUsers: new Map() });
  cookieStore.set(cookieName, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: lifetime });
  return new Response(null, { status: 303, headers: { "Location": "/dashboard", "Cache-Control": "no-store" } });
}

export async function logoutToken() {
  return (await readDemoSession())?.csrf ?? null;
}

export async function logout(request: Request) {
  const session = await readDemoSession();
  if (session && (await request.formData()).get("csrf") !== session.csrf) {
    return new Response(null, { status: 403 });
  }
  const cookieStore = await cookies();
  const id = cookieStore.get(cookieName)?.value;
  if (id) sessions.delete(id);
  cookieStore.delete(cookieName);
  return new Response(null, { status: 303, headers: { "Location": "/", "Cache-Control": "no-store" } });
}
