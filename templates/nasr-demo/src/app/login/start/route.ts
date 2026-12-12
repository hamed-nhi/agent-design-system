import { loginStart } from "@/shared/auth/iam.server";

export async function POST(request: Request) {
  return loginStart(request);
}
