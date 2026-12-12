"use server";

import { redirect } from "next/navigation";
import { provisionUser, updateUserLifecycle } from "./api/users.server";
import { isUserId } from "../../shared/api/server-client";

export type UserActionState = { error?: string; email?: string; displayName?: string };

function message(status: string) {
  switch (status) {
    case "unauthenticated": return "برای ادامه دوباره وارد شوید.";
    case "forbidden": return "مجوز انجام این عملیات را ندارید.";
    case "unconfigured": return "اتصال به سرویس مدیریت کاربران هنوز تنظیم نشده است.";
    case "service-auth-rejected": return "Keycloak توکن سرویس را صادر نکرد. دسترسی کلاینت را برای مدیریت کاربران بررسی کنید.";
    case "not-found": return "این کاربر در دسترس نیست.";
    case "conflict": return "اطلاعات تغییر کرده یا درخواست تکراری است. صفحه را دوباره بارگذاری کنید.";
    case "invalid": return "سرویس 3i اطلاعات ارسال‌شده را نپذیرفت.";
    case "rate-limited": return "درخواست‌های زیادی ارسال شده است. کمی بعد دوباره تلاش کنید.";
    default: return "انجام عملیات ممکن نشد. کمی بعد دوباره تلاش کنید.";
  }
}

export async function provisionUserAction(_: UserActionState, form: FormData): Promise<UserActionState> {
  const rawEmail = form.get("email");
  const rawName = form.get("displayName");
  const key = form.get("idempotencyKey");
  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";
  const displayName = typeof rawName === "string" ? rawName.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || displayName.length > 256 ||
      typeof key !== "string" || !isUserId(key)) {
    return { error: "ایمیل معتبر و نامی با حداکثر ۲۵۶ نویسه وارد کنید.", email: email.slice(0, 254), displayName: displayName.slice(0, 256) };
  }
  const result = await provisionUser(email, displayName || null, key);
  if (result.status === "ok" || result.status === "pending") {
    redirect(`/dashboard/users?result=${result.status === "pending" ? "pending" : "created"}`);
  }
  return { error: message(result.status), email, displayName };
}

export async function lifecycleAction(userId: string, version: number, status: "Enabled" | "Disabled", form: FormData): Promise<void> {
  if (!isUserId(userId)) redirect("/dashboard/users");
  if (!Number.isSafeInteger(version) || version < 1 || (status !== "Enabled" && status !== "Disabled") ||
      form.get("intent") !== status) redirect(`/dashboard/users/${userId}?result=invalid`);
  const result = await updateUserLifecycle(userId, status, version);
  redirect(`/dashboard/users/${userId}?result=${result.status === "ok" ? "updated" : result.status}`);
}
