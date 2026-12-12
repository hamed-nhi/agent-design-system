import { requireSession } from "@/shared/auth/index.server";
export async function GET() {
  const result = await requireSession();
  const status = result.status === "allowed" ? 204 : result.status === "unauthenticated" ? 401 : result.status === "forbidden" ? 403 : 503;
  return new Response(null, { status, headers: { "Cache-Control": "no-store" } });
}
