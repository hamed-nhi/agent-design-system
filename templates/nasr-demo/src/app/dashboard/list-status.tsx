import Link from "next/link";
import type { AdminFailure } from "@/shared/api/server-client";
import { RetryButton } from "./retry-button";
import styles from "./dashboard.module.css";

export function ListStatus({ status, users = false }: { status: AdminFailure["status"]; users?: boolean }) {
  if (status === "unconfigured") {
    if (users) return <div><strong>اتصال به سرویس کاربران تنظیم نشده است</strong><p>از مدیر سامانه بخواهید اتصال را بررسی کند.</p></div>;
    return <div><strong>اتصال به سرویس نقش‌ها تنظیم نشده است</strong><p>پس از تنظیم اتصال، نقش‌ها در این صفحه نمایش داده می‌شوند.</p></div>;
  }
  if (status === "unauthenticated") {
    return <p>سرویس مدیریت نشست را نپذیرفت. <Link href="/login/start">ورود دوباره</Link></p>;
  }
  if (status === "service-auth-rejected") {
    return <p>اتصال به سرویس کاربران برقرار نشد. از مدیر سامانه بخواهید دسترسی سرویس را بررسی کند.</p>;
  }
  if (status === "forbidden") return <p>شما مجوز مشاهدهٔ این فهرست را ندارید.</p>;
  if (status === "not-found") return <p>رکورد درخواستی در دسترس نیست.</p>;
  if (status === "invalid") return <p>سرویس 3i درخواست را نپذیرفت.</p>;
  if (status === "rate-limited") return <p>درخواست‌های زیادی ارسال شده است. کمی بعد دوباره تلاش کنید.</p>;
  return <p>دریافت فهرست ممکن نشد. کمی بعد دوباره تلاش کنید.</p>;
}

export function ListReadState({ status, users }: { status: AdminFailure["status"]; users?: boolean }) {
  return (
    <div className={styles.empty}>
      <ListStatus status={status} users={users} />
      {(status === "unavailable" || status === "rate-limited") && <RetryButton />}
    </div>
  );
}
