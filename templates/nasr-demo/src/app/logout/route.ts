import { logout } from "@/shared/auth/iam.server";
export async function POST(request: Request) { return logout(request); }
